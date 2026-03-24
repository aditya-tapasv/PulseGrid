'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Trophy, AlertOctagon, ArrowLeft, Inbox } from 'lucide-react'
import { DualBarChart } from '@/components/charts/DualBarChart'
import styles from './page.module.css'
import type { Poll } from '@/lib/types'

interface ResultItem {
  id: string
  name: string
  raw: number
  weighted: number
  avgConfidence: number
}

interface ResultsClientProps {
  poll: Poll
  results: ResultItem[]
  totalVotes: number
}

export function ResultsClient({ poll, results, totalVotes }: ResultsClientProps) {
  const winner = results.length > 0
    ? results.reduce((a, b) => (a.weighted >= b.weighted ? a : b))
    : null

  const hasVotes = totalVotes > 0

  return (
    <div className={styles.container}>
      <Link href="/dashboard" className={styles.backLink}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <div className={styles.badge}>{poll.status === 'closed' ? 'Poll Closed' : 'In Progress'}</div>
          <h1 className={styles.title}>{poll.title}</h1>
          <p className={styles.subtitle}>
            Team + confidence weighted view · {totalVotes} total {totalVotes === 1 ? 'vote' : 'votes'}
            {poll.is_anonymous ? ' · Anonymous' : ''}
          </p>
        </div>
        <Link href={`/polls/${poll.id}`}>
          <Button variant="secondary">View Poll</Button>
        </Link>
      </header>

      {!hasVotes ? (
        <Card className={styles.emptyState}>
          <Inbox size={32} style={{ opacity: 0.3 }} />
          <p>No votes have been cast yet.</p>
          <Link href={`/polls/${poll.id}`}>
            <Button size="sm">Be the first to vote</Button>
          </Link>
        </Card>
      ) : (
        <>
          {winner && (
            <div className={styles.winnerSection}>
              <Card variant="liquid" className={styles.winnerCard}>
                <div className={styles.winnerIcon}><Trophy size={32} /></div>
                <div className={styles.winnerText}>
                  <h2 className={styles.winnerLabel}>Leading Option</h2>
                  <div className={styles.winnerValue}>{winner.name}</div>
                  <p className={styles.winnerReasoning}>
                    {winner.raw} raw votes · {winner.avgConfidence}% avg confidence
                  </p>
                </div>
                <div className={styles.winnerStats}>
                  <div className={styles.statChip}>
                    <b>{winner.raw}</b>
                    <span>Raw Votes</span>
                  </div>
                  <div className={styles.statChip}>
                    <b>{winner.avgConfidence}%</b>
                    <span>Avg Confidence</span>
                  </div>
                </div>
              </Card>
            </div>
          )}

          <div className={styles.grid}>
            <div className={styles.mainCol}>
              <Card className={styles.chartCard}>
                <h3 className={styles.cardTitle}>Raw vs Weighted Outcome</h3>
                <p className={styles.cardDesc}>Comparing raw vote counts to weighted decision impact.</p>
                <DualBarChart data={results} />
              </Card>

              <Card className={styles.breakdownCard}>
                <h3 className={styles.cardTitle}>Vote Breakdown</h3>
                <div className={styles.breakdownList}>
                  {results.map(r => (
                    <div key={r.id} className={styles.breakdownRow}>
                      <span className={styles.breakdownName}>{r.name}</span>
                      <div className={styles.breakdownBarWrap}>
                        <div
                          className={styles.breakdownBar}
                          style={{ width: totalVotes > 0 ? `${(r.raw / totalVotes) * 100}%` : '0%' }}
                        />
                      </div>
                      <span className={styles.breakdownCount}>{r.raw}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className={styles.sideCol}>
              {winner && results.length > 1 && (() => {
                const loser = results.find(r => r.id !== winner.id)
                const confDiff = winner.avgConfidence - (loser?.avgConfidence ?? 0)
                const hasConflict = confDiff > 0 && loser && loser.raw > winner.raw
                return hasConflict ? (
                  <Card className={styles.alertCard} glow>
                    <h3 className={styles.cardTitleAlert}>
                      <AlertOctagon size={18} /> Misalignment Alert
                    </h3>
                    <p className={styles.alertText}>
                      <b>{loser?.name}</b> leads in raw votes but <b>{winner.name}</b> has higher confidence. Consider a team sync.
                    </p>
                  </Card>
                ) : null
              })()}

              <Card className={styles.statsListCard}>
                <h3 className={styles.cardTitle}>Results Summary</h3>
                {results.map(r => (
                  <div key={r.id} className={styles.statRow}>
                    <span>{r.name}</span>
                    <div className={styles.participationWrap}>
                      <div
                        className={styles.participationBar}
                        style={{
                          width: totalVotes > 0 ? `${(r.raw / totalVotes) * 100}%` : '0%',
                          background: r.id === winner?.id ? 'var(--accent-primary)' : 'var(--accent-secondary)'
                        }}
                      />
                    </div>
                    <span>{totalVotes > 0 ? Math.round((r.raw / totalVotes) * 100) : 0}%</span>
                  </div>
                ))}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
