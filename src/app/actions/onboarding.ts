'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Designation } from '@/lib/types'

function createWorkspaceSlug(name: string) {
  const baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const fallbackSlug = 'workspace';
  const suffix = crypto.randomUUID().slice(0, 8);

  return `${baseSlug || fallbackSlug}-${suffix}`;
}

export async function onboardUser(formData: FormData) {
  const supabase = await createClient()
  const { data: { session }, error: sessionError } = await supabase.auth.getSession()

  if (sessionError) {
    console.error('Onboarding session check failed:', sessionError)
    return { error: `Session validation failed: ${sessionError.message}` }
  }

  if (!session?.user) {
    redirect('/login')
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError) {
    console.error('Onboarding user lookup failed:', userError)
    return { error: `User lookup failed: ${userError.message}` }
  }

  if (!user) {
    redirect('/login')
  }

  const fullName = formData.get('fullName') as string
  const designation = formData.get('designation') as Designation
  const workspaceName = formData.get('workspaceName') as string
  const primaryTeamName = formData.get('primaryTeam') as string
  const workspaceId = crypto.randomUUID()
  const workspaceSlug = createWorkspaceSlug(workspaceName)

  // 1. Update profile
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({
      id: user.id,
      email: user.email ?? null,
      full_name: fullName,
      designation,
    })

  if (profileError) {
    console.error('Profile update failed:', profileError)
    return { error: `Profile update failed: ${profileError.message}` }
  }

  // 2. Create workspace
  const { error: workspaceError } = await supabase
    .from('workspaces')
    .insert({ id: workspaceId, name: workspaceName, slug: workspaceSlug, created_by: user.id })

  if (workspaceError) {
    console.error('Workspace insert failed:', workspaceError)
    return { error: `Workspace insert failed: ${workspaceError.message}` }
  }

  // 3. Insert creator as workspace admin member
  const { error: memberError } = await supabase
    .from('workspace_members')
    .insert({
      workspace_id: workspaceId,
      user_id: user.id,
      role: 'admin',
    })

  if (memberError) {
    console.error('Workspace membership insert failed:', memberError)
    return { error: `Workspace membership insert failed: ${memberError.message}` }
  }

  // 4. Create default teams after membership exists so current RLS policies allow the insert.
  const defaultTeams = [
    { name: 'Product', type: 'PM' },
    { name: 'Design', type: 'Design' },
    { name: 'Engineering', type: 'Dev' },
  ] as const
  const { data: teams, error: teamsError } = await supabase
    .from('teams')
    .insert(defaultTeams.map(team => ({
      workspace_id: workspaceId,
      name: team.name,
      type: team.type,
    })))
    .select('id, name')

  if (teamsError || !teams) {
    if (teamsError) {
      console.error('Team creation failed:', teamsError)
    }
    return { error: `Team creation failed: ${teamsError?.message}` }
  }

  // 5. Find the chosen primary team and assign it on the workspace membership record
  const primaryTeam = teams.find(t => t.name === primaryTeamName)
  if (primaryTeam) {
    const { error: teamMemberError } = await supabase
      .from('workspace_members')
      .update({ team_id: primaryTeam.id })
      .eq('workspace_id', workspaceId)
      .eq('user_id', user.id)

    if (teamMemberError) {
      console.error('Primary team assignment failed:', teamMemberError)
      return { error: `Primary team assignment failed: ${teamMemberError.message}` }
    }
  }

  redirect('/dashboard')
}
