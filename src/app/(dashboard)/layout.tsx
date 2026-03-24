import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
import styles from './layout.module.css';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let userName = 'You';
  let userRole = 'Member';

  if (user) {
    const { data: membership } = await supabase
      .from('workspace_members')
      .select('role')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle();

    if (membership) {
      userRole = membership.role ?? 'Member';
      userName =
        profile?.full_name ??
        user.email?.split('@')[0] ??
        'You';
    }
  }

  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.mainWrapper}>
        <TopNav userName={userName} userRole={userRole} />
        <main className={styles.content}>
          <div className={styles.glassContainer}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
