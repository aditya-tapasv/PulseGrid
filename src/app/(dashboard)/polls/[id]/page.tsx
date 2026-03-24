import { getPollWithOptions } from '@/app/actions/polls'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { VotingClient } from './VotingClient'

export default async function PollVotingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const data = await getPollWithOptions(id)
  if (!data) notFound()

  const { poll, options } = data

  if (poll.status === 'closed') {
    redirect(`/polls/${id}/results`)
  }

  // Check if user already voted
  const { data: existingVote } = await supabase
    .from('votes')
    .select('option_id, confidence_score')
    .eq('poll_id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  // Get user designation for weight display
  const { data: profile } = await supabase
    .from('profiles')
    .select('designation')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <VotingClient
      poll={poll}
      options={options}
      existingVote={existingVote ?? null}
      userDesignation={profile?.designation ?? 'Member'}
    />
  )
}
