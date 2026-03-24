import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from './DashboardClient'

export default async function DashboardHome() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Fetch workspace membership
  const { data: membership } = await supabase
    .from('workspace_members')
    .select('workspace_id, role, workspaces(name)')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (!membership) redirect('/onboarding')

  const workspace = Array.isArray(membership.workspaces)
    ? membership.workspaces[0]
    : membership.workspaces
  const workspaceName = (workspace as { name: string } | null)?.name ?? 'My Workspace'

  // Fetch visible polls through RLS to avoid over-filtering to the wrong workspace row.
  const { data: polls } = await supabase
    .from('polls')
    .select('id, title, poll_type, deadline_at, status, created_at')
    .order('created_at', { ascending: false })
    .limit(10)

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, designation')
    .eq('id', user.id)
    .single()

  // Stats
  const now = new Date()
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
  const visiblePolls = (polls ?? []).filter(p => p.status !== 'closed')
  const closingSoon = visiblePolls.filter(p => p.deadline_at && p.deadline_at < in24h).length

  return (
    <DashboardClient
      workspaceName={workspaceName}
      polls={visiblePolls}
      activePollCount={visiblePolls.length}
      closingSoonCount={closingSoon}
      userName={profile?.full_name ?? 'there'}
      designation={profile?.designation ?? 'PM'}
    />
  )
}
