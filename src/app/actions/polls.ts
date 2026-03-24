'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { PollType } from '@/lib/types'

const POLL_TYPE_CANDIDATES: Record<string, string[]> = {
  ai_comparison: ['ai_comparison', 'comparison', 'ai_output_comparison'],
  trade_off: ['trade_off', 'tradeoff', 'trade-off'],
  priority: ['priority', 'priority_ranking'],
  feasibility: ['feasibility', 'feasibility_review'],
  design_clarity: ['design_clarity', 'design_review'],
  risk: ['risk', 'risk_review'],
}

function getTeamWeight(team: { name?: string | null; type?: string | null } | null) {
  const normalizedName = team?.name?.toLowerCase() ?? ''
  const normalizedType = team?.type?.toLowerCase() ?? ''

  if (normalizedType === 'pm' || normalizedName === 'product') return 1.3
  if (normalizedType === 'design' || normalizedName === 'design') return 1.2
  if (normalizedType === 'dev' || normalizedName === 'engineering') return 1.1
  return 1.0
}

export interface CreatePollInput {
  title: string
  description: string
  pollType: PollType
  isAnonymous: boolean
  requireConfidence: boolean
  requireReasoning: boolean
  deadlineHours: number
  options: { title: string; description: string }[]
}

export async function createPoll(data: CreatePollInput) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id)
    .limit(1)
    .single()

  if (!membership) return { error: 'No workspace found. Please complete onboarding first.' }

  const deadlineAt = data.deadlineHours > 0
    ? new Date(Date.now() + data.deadlineHours * 60 * 60 * 1000).toISOString()
    : null
  const pollId = crypto.randomUUID()

  let pollError: { message: string; code?: string | null } | null = null
  const candidateTypes = POLL_TYPE_CANDIDATES[data.pollType] ?? [data.pollType]

  for (const pollType of candidateTypes) {
    const { error } = await supabase
      .from('polls')
      .insert({
        id: pollId,
        workspace_id: membership.workspace_id,
        created_by: user.id,
        title: data.title,
        description: data.description,
        poll_type: pollType,
        status: 'active',
        is_anonymous: data.isAnonymous,
        requires_confidence: data.requireConfidence,
        requires_reasoning: data.requireReasoning,
        deadline_at: deadlineAt,
      })

    if (!error) {
      pollError = null
      break
    }

    pollError = error
    if (error.code !== '23514' || !error.message.includes('poll_type')) {
      break
    }
  }

  if (pollError) {
    console.error('Poll creation failed:', pollError)
    return { error: `Poll creation failed: ${pollError.message}` }
  }

  const { error: optionsError } = await supabase
    .from('poll_options')
    .insert(
      data.options.map((opt, i) => ({
        poll_id: pollId,
        title: opt.title,
        description: opt.description,
        attachment_url: null,
        display_order: i,
      }))
    )

  if (optionsError) {
    console.error('Options creation failed:', optionsError)
    return { error: `Options creation failed: ${optionsError.message}` }
  }

  redirect(`/polls/${pollId}`)
}

export async function getPollsForUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id)
    .limit(1)
    .single()

  if (!membership) return null

  const { data: polls } = await supabase
    .from('polls')
    .select('*')
    .order('created_at', { ascending: false })

  return polls
}

export async function getPollWithOptions(pollId: string) {
  const supabase = await createClient()

  const { data: poll } = await supabase
    .from('polls')
    .select('*')
    .eq('id', pollId)
    .single()

  if (!poll) return null

  const { data: options } = await supabase
    .from('poll_options')
    .select('*')
    .eq('poll_id', pollId)
    .order('display_order')

  return { poll, options: options ?? [] }
}

export async function castVote(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const pollId = formData.get('pollId') as string
  const optionId = formData.get('optionId') as string
  const confidenceScore = Number(formData.get('confidence') ?? 80)

  const { error } = await supabase
    .from('votes')
    .upsert({
      poll_id: pollId,
      option_id: optionId,
      user_id: user.id,
      confidence_score: confidenceScore,
    }, { onConflict: 'poll_id,user_id' })

  if (error) return { error: error.message }

  redirect(`/polls/${pollId}/results`)
}

export async function getPollResults(pollId: string) {
  const supabase = await createClient()

  const { data: poll } = await supabase
    .from('polls')
    .select('workspace_id')
    .eq('id', pollId)
    .single()

  const { data: votes } = await supabase
    .from('votes')
    .select('option_id, confidence_score, user_id')
    .eq('poll_id', pollId)

  const { data: options } = await supabase
    .from('poll_options')
    .select('id, title')
    .eq('poll_id', pollId)
    .order('display_order')

  if (!poll || !votes || !options) return null

  const voterIds = votes.map(v => v.user_id)
  let memberships: {
    user_id: string
    teams:
      | { name: string | null; type: string | null }
      | { name: string | null; type: string | null }[]
      | null
  }[] = []

  if (voterIds.length > 0) {
    const { data: membershipData } = await supabase
      .from('workspace_members')
      .select('user_id, teams(name, type)')
      .eq('workspace_id', poll.workspace_id)
      .in('user_id', voterIds)

    memberships = membershipData ?? []
  }

  const teamByUserId = new Map(
    memberships.map(member => {
      const team = Array.isArray(member.teams) ? member.teams[0] ?? null : member.teams
      return [member.user_id, team]
    })
  )

  // Raw votes are simple counts.
  // Weighted score is team weight x confidence factor, summed per option.
  const results = options.map(opt => {
    const optVotes = votes.filter(v => v.option_id === opt.id)
    const avgConf = optVotes.length > 0
      ? Math.round(optVotes.reduce((sum, vote) => sum + (vote.confidence_score ?? 50), 0) / optVotes.length)
      : 0
    const weightedScore = optVotes.length > 0
      ? parseFloat(optVotes.reduce((sum, vote) => {
        const teamWeight = getTeamWeight(teamByUserId.get(vote.user_id) ?? null)
        const confidenceFactor = (vote.confidence_score ?? 50) / 100
        return sum + (teamWeight * confidenceFactor)
      }, 0).toFixed(2))
      : 0

    return {
      id: opt.id,
      name: opt.title,
      raw: optVotes.length,
      weighted: weightedScore,
      avgConfidence: avgConf,
    }
  })

  return { results, totalVotes: votes.length }
}
