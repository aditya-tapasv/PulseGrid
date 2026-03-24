import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Clock, Plus, Inbox, CheckCircle2, Activity } from 'lucide-react'
import styles from './page.module.css'

const POLL_TYPE_LABELS: Record<string, string> = {
  ai_comparison: 'AI Comparison',
  comparison: 'AI Comparison',
  trade_off: 'Trade-off',
  tradeoff: 'Trade-off',
  'trade-off': 'Trade-off',
  priority: 'Priority Ranking',
  priority_ranking: 'Priority Ranking',
  feasibility: 'Feasibility',
  feasibility_review: 'Feasibility',
  design_clarity: 'Design Clarity',
  design_review: 'Design Clarity',
  risk: 'Risk Review',
  risk_review: 'Risk Review',
}

function timeLeft(deadlineAt: string | null): string {
  if (!deadlineAt) return 'No deadline'
  const diff = new Date(deadlineAt).getTime() - Date.now()
  if (diff <= 0) return 'Expired'
  const hours = Math.floor(diff / (1000 * 60 * 60))
  if (hours < 24) return `${hours}h left`
  return `${Math.floor(hours / 24)}d left`
}

export default async function PollsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (!membership) redirect('/onboarding')

  const { data: polls } = await supabase
    .from('polls')
    .select('id, title, poll_type, deadline_at, status, created_at')
    .order('created_at', { ascending: false })

  const activePolls = (polls ?? []).filter(p => p.status !== 'closed')
  const closedPolls = (polls ?? []).filter(p => p.status === 'closed')

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>All Polls</h1>
          <p className={styles.subtitle}>{(polls ?? []).length} total · {activePolls.length} active</p>
        </div>
        <Link href="/polls/create">
          <Button><Plus size={16} /> New Poll</Button>
        </Link>
      </header>

      {(polls ?? []).length === 0 ? (
        <Card className={styles.emptyState}>
          <Inbox size={40} style={{ opacity: 0.3 }} />
          <p>No polls yet in this workspace.</p>
          <Link href="/polls/create">
            <Button variant="secondary">Create your first poll</Button>
          </Link>
        </Card>
      ) : (
        <>
          {activePolls.length > 0 && (
            <section>
              <h2 className={styles.sectionTitle}><Activity size={16} /> Active</h2>
              <div className={styles.pollList}>
                {activePolls.map(poll => (
                  <Card key={poll.id} className={styles.pollCard}>
                    <div className={styles.pollInfo}>
                      <span className={styles.typeBadge}>{POLL_TYPE_LABELS[poll.poll_type] ?? poll.poll_type}</span>
                      <h3 className={styles.pollTitle}>{poll.title}</h3>
                      {poll.deadline_at && (
                        <span className={styles.meta}><Clock size={12} /> {timeLeft(poll.deadline_at)}</span>
                      )}
                    </div>
                    <Link href={`/polls/${poll.id}`}>
                      <Button size="sm">Vote</Button>
                    </Link>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {closedPolls.length > 0 && (
            <section>
              <h2 className={styles.sectionTitle}><CheckCircle2 size={16} /> Closed</h2>
              <div className={styles.pollList}>
                {closedPolls.map(poll => (
                  <Card key={poll.id} className={styles.pollCard} variant="glass">
                    <div className={styles.pollInfo}>
                      <span className={styles.typeBadge}>{POLL_TYPE_LABELS[poll.poll_type] ?? poll.poll_type}</span>
                      <h3 className={styles.pollTitle} style={{ opacity: 0.7 }}>{poll.title}</h3>
                      <span className={styles.meta}>Closed</span>
                    </div>
                    <Link href={`/polls/${poll.id}/results`}>
                      <Button variant="secondary" size="sm">Results</Button>
                    </Link>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
