import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { DualBarChart } from '@/components/charts/DualBarChart'
import { BarChart2, Vote, Activity, TrendingUp } from 'lucide-react'
import styles from './page.module.css'

export default async function AnalyticsPage() {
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

  // Fetch all polls visible to the current member through RLS.
  const { data: polls } = await supabase
    .from('polls')
    .select('id, title, poll_type, status')
    .order('created_at', { ascending: false })
    .limit(10)

  // Fetch all votes for this workspace's polls
  const pollIds = (polls ?? []).map(p => p.id)
  let votes: { poll_id: string; confidence_score: number | null }[] = []
  if (pollIds.length > 0) {
    const { data: voteData } = await supabase
      .from('votes')
      .select('poll_id, confidence_score')
      .in('poll_id', pollIds)
    votes = voteData ?? []
  }

  const totalPolls = (polls ?? []).length
  const totalVotes = votes.length
  const avgConfidence = votes.length > 0
    ? Math.round(votes.reduce((s, v) => s + (v.confidence_score ?? 50), 0) / votes.length)
    : 0

  // Build per-poll chart data
  const chartData = (polls ?? []).map(p => {
    const pVotes = votes.filter(v => v.poll_id === p.id)
    const raw = pVotes.length
    const weighted = pVotes.length > 0
      ? parseFloat(pVotes.reduce((s, v) => s + (v.confidence_score ?? 50) / 100, 0).toFixed(2))
      : 0
    return { name: p.title.length > 22 ? p.title.slice(0, 22) + '…' : p.title, raw, weighted }
  })

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Analytics</h1>
          <p className={styles.subtitle}>Workspace-wide voting insights</p>
        </div>
      </header>

      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIcon}><BarChart2 size={20} /></div>
          <div>
            <div className={styles.statLabel}>Total Polls</div>
            <div className={styles.statValue}>{totalPolls}</div>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(139, 92, 246, 0.2)', color: 'var(--accent-secondary)' }}>
            <Vote size={20} />
          </div>
          <div>
            <div className={styles.statLabel}>Total Votes</div>
            <div className={styles.statValue}>{totalVotes}</div>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(20, 184, 166, 0.2)', color: 'var(--accent-tertiary)' }}>
            <TrendingUp size={20} />
          </div>
          <div>
            <div className={styles.statLabel}>Avg Confidence</div>
            <div className={styles.statValue}>{avgConfidence}%</div>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(34, 197, 94, 0.2)', color: 'var(--success)' }}>
            <Activity size={20} />
          </div>
          <div>
            <div className={styles.statLabel}>Active Polls</div>
            <div className={styles.statValue}>{(polls ?? []).filter(p => p.status !== 'closed').length}</div>
          </div>
        </Card>
      </div>

      {chartData.length > 0 ? (
        <Card className={styles.chartCard}>
          <h2 className={styles.cardTitle}>Votes Per Poll — Raw vs Weighted</h2>
          <p className={styles.cardDesc}>Weighted score accounts for voter confidence (higher confidence = higher weight).</p>
          <DualBarChart data={chartData} />
        </Card>
      ) : (
        <Card className={styles.emptyState}>
          <BarChart2 size={40} style={{ opacity: 0.3 }} />
          <p>No polls or votes yet. Create a poll to start gathering data.</p>
        </Card>
      )}

      {(polls ?? []).length > 0 && (
        <Card className={styles.tableCard}>
          <h2 className={styles.cardTitle}>Poll Summary</h2>
          <div className={styles.table}>
            <div className={styles.tableHeader}>
              <span>Poll</span>
              <span>Status</span>
              <span>Votes</span>
              <span>Avg Confidence</span>
            </div>
            {(polls ?? []).map(p => {
              const pVotes = votes.filter(v => v.poll_id === p.id)
              const conf = pVotes.length > 0
                ? Math.round(pVotes.reduce((s, v) => s + (v.confidence_score ?? 50), 0) / pVotes.length)
                : '—'
              return (
                <div key={p.id} className={styles.tableRow}>
                  <span className={styles.pollName}>{p.title}</span>
                  <span className={`${styles.statusBadge} ${p.status !== 'closed' ? styles.active : styles.closed}`}>
                    {p.status}
                  </span>
                  <span>{pVotes.length}</span>
                  <span>{conf}{typeof conf === 'number' ? '%' : ''}</span>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
