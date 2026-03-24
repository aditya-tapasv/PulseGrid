import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { signOut } from '@/app/actions/auth'
import { User, Building2, Shield, LogOut } from 'lucide-react'
import styles from './page.module.css'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role, workspace_id, workspaces(name)')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (!membership) redirect('/onboarding')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, designation')
    .eq('id', user.id)
    .maybeSingle()

  const workspace = Array.isArray(membership.workspaces)
    ? membership.workspaces[0]
    : membership.workspaces
  const workspaceName = (workspace as { name: string } | null)?.name ?? 'My Workspace'
  const fullName = profile?.full_name ?? user.email?.split('@')[0] ?? 'User'
  const designation = profile?.designation ?? 'Member'

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Settings</h1>
          <p className={styles.subtitle}>Your account and workspace configuration</p>
        </div>
      </header>

      <div className={styles.grid}>
        <Card className={styles.section}>
          <div className={styles.sectionHeader}>
            <User size={18} className={styles.sectionIcon} />
            <h2 className={styles.sectionTitle}>Your Profile</h2>
          </div>
          <div className={styles.fieldList}>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Full Name</span>
              <span className={styles.fieldValue}>{fullName}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Email</span>
              <span className={styles.fieldValue}>{user.email}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Designation</span>
              <span className={styles.fieldValue}>{designation}</span>
            </div>
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHeader}>
            <Building2 size={18} className={styles.sectionIcon} />
            <h2 className={styles.sectionTitle}>Workspace</h2>
          </div>
          <div className={styles.fieldList}>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Workspace Name</span>
              <span className={styles.fieldValue}>{workspaceName}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Your Role</span>
              <span className={styles.fieldValue} style={{ textTransform: 'capitalize' }}>{membership.role}</span>
            </div>
          </div>
        </Card>

        <Card className={styles.section}>
          <div className={styles.sectionHeader}>
            <Shield size={18} className={styles.sectionIcon} />
            <h2 className={styles.sectionTitle}>Account</h2>
          </div>
          <p className={styles.dangerText}>Sign out of PulseGrid. You&apos;ll need to log back in to access your workspace.</p>
          <form action={signOut}>
            <Button type="submit" variant="secondary" className={styles.signOutBtn}>
              <LogOut size={16} /> Sign Out
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
