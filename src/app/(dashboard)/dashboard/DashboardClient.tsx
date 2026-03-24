'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Activity, Clock, ArrowRight, CheckCircle2, Plus, Inbox } from 'lucide-react'
import styles from './page.module.css'
import type { Poll } from '@/lib/types'

// Calculate time remaining in a human-readable string
function timeLeft(deadlineAt: string | null): string {
  if (!deadlineAt) return 'No deadline'
  const diff = new Date(deadlineAt).getTime() - Date.now()
  if (diff <= 0) return 'Expired'
  const hours = Math.floor(diff / (1000 * 60 * 60))
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return `${days}d`
}

function isUrgent(deadlineAt: string | null): boolean {
  if (!deadlineAt) return false
  const diff = new Date(deadlineAt).getTime() - Date.now()
  return diff > 0 && diff < 24 * 60 * 60 * 1000
}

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

interface DashboardClientProps {
  workspaceName: string
  polls: Pick<Poll, 'id' | 'title' | 'poll_type' | 'deadline_at' | 'status' | 'created_at'>[]
  activePollCount: number
  closingSoonCount: number
  userName: string
  designation: string
}

export function DashboardClient({
  workspaceName,
  polls,
  activePollCount,
  closingSoonCount,
  userName,
  designation,
}: DashboardClientProps) {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{workspaceName}</h1>
          <p className={styles.subtitle}>
            Welcome back, <b>{userName}</b> · {designation}
          </p>
        </div>
        <Link href="/polls/create">
          <Button><Plus size={16} /> New Poll</Button>
        </Link>
      </header>

      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIcon}><Activity size={20} /></div>
          <div>
            <div className={styles.statLabel}>Active Polls</div>
            <div className={styles.statValue}>{activePollCount}</div>
          </div>
        </Card>
        <Card className={styles.statCard} glow>
          <div className={styles.statIcon} style={{ background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)' }}>
            <Clock size={20} />
          </div>
          <div>
            <div className={styles.statLabel}>Closing in 24h</div>
            <div className={styles.statValue}>{closingSoonCount}</div>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(34, 197, 94, 0.2)', color: 'var(--success)' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className={styles.statLabel}>Total Active</div>
            <div className={styles.statValue}>{activePollCount}</div>
          </div>
        </Card>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.mainCol}>
          <h2 className={styles.sectionTitle}>Active Polls</h2>

          {polls.length === 0 ? (
            <Card className={styles.emptyState}>
              <Inbox size={32} className={styles.emptyIcon} />
              <p>No active polls yet.</p>
              <Link href="/polls/create">
                <Button variant="secondary" size="sm">Create your first poll</Button>
              </Link>
            </Card>
          ) : (
            <div className={styles.pollList}>
              {polls.map(poll => {
                const urgent = isUrgent(poll.deadline_at)
                return (
                  <Card
                    key={poll.id}
                    className={styles.pollCard}
                    variant={urgent ? 'liquid' : 'glass'}
                  >
                    <div className={styles.pollInfo}>
                      {urgent && <span className={styles.urgentBadge}>Urgent</span>}
                      <h3 className={styles.pollTitle}>{poll.title}</h3>
                      <div className={styles.pollMeta}>
                        <span className={styles.typeBadge}>{POLL_TYPE_LABELS[poll.poll_type] ?? poll.poll_type}</span>
                        {poll.deadline_at && (
                          <span className={styles.timeleft}>
                            <Clock size={14} /> {timeLeft(poll.deadline_at)} left
                          </span>
                        )}
                      </div>
                    </div>
                    <Link href={`/polls/${poll.id}`}>
                      <Button variant={urgent ? 'primary' : 'secondary'} size="sm">
                        Vote Now <ArrowRight size={14} />
                      </Button>
                    </Link>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        <div className={styles.sideCol}>
          <h2 className={styles.sectionTitle}>Quick Actions</h2>
          <Card className={styles.alignmentCard}>
            <Link href="/polls/create" className={styles.quickAction}>
              <Plus size={18} />
              <span>Create AI Comparison Poll</span>
            </Link>
            <Link href="/polls/create" className={styles.quickAction}>
              <Activity size={18} />
              <span>Launch Priority Poll</span>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
