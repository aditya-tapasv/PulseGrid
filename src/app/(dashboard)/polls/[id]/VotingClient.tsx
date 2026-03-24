'use client'

import { useState, useTransition } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Clock, MessageSquare, AlertTriangle, Send, Loader2, Sparkles, CheckCircle2 } from 'lucide-react'
import styles from './page.module.css'
import { castVote } from '@/app/actions/polls'
import type { Poll, PollOption } from '@/lib/types'

const POLL_TYPE_LABELS: Record<string, string> = {
  ai_comparison: 'AI Output Comparison',
  comparison: 'AI Output Comparison',
  trade_off: 'Trade-off Poll',
  tradeoff: 'Trade-off Poll',
  'trade-off': 'Trade-off Poll',
  priority: 'Priority Ranking',
  priority_ranking: 'Priority Ranking',
  feasibility: 'Feasibility Review',
  feasibility_review: 'Feasibility Review',
  design_clarity: 'Design Clarity',
  design_review: 'Design Clarity',
  risk: 'Risk Review',
  risk_review: 'Risk Review',
}

function timeLeft(deadlineAt: string | null): string {
  if (!deadlineAt) return 'No deadline'
  const diff = new Date(deadlineAt).getTime() - Date.now()
  if (diff <= 0) return 'Poll closed'
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  if (hours < 1) return `${mins}m`
  if (hours < 24) return `${hours}h ${mins}m`
  return `${Math.floor(hours / 24)}d ${hours % 24}h`
}

interface VotingClientProps {
  poll: Poll
  options: PollOption[]
  existingVote: { option_id: string; confidence_score: number | null } | null
  userDesignation: string
}

export function VotingClient({ poll, options, existingVote, userDesignation }: VotingClientProps) {
  const [selectedOpt, setSelectedOpt] = useState<string | null>(existingVote?.option_id ?? null)
  const [confidence, setConfidence] = useState(existingVote?.confidence_score ?? 80)
  const [reasoning, setReasoning] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const isAlreadyVoted = !!existingVote

  async function handleSubmit() {
    if (!selectedOpt) { setError('Please select an option first'); return }
    if (poll.requires_reasoning && reasoning.trim().length < 5) {
      setError('Please add at least 5 characters of reasoning')
      return
    }
    setError(null)

    const formData = new FormData()
    formData.set('pollId', poll.id)
    formData.set('optionId', selectedOpt)
    formData.set('confidence', String(confidence))

    startTransition(() => {
      castVote(formData)
    })
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleSection}>
          <div className={styles.typeBadge}>
            <Sparkles size={14} /> {POLL_TYPE_LABELS[poll.poll_type] ?? poll.poll_type}
          </div>
          <h1 className={styles.title}>{poll.title}</h1>
          {poll.description && (
            <p className={styles.context}>{poll.description}</p>
          )}
        </div>
        <div className={styles.metaSection}>
          <Card className={styles.timerCard} glow>
            <Clock size={16} className={styles.urgentIcon} />
            <div className={styles.timerInfo}>
              <span className={styles.timerLabel}>Closing In</span>
              <span className={styles.timerValue}>{timeLeft(poll.deadline_at)}</span>
            </div>
          </Card>
          {isAlreadyVoted && (
            <div className={styles.votedBadge}>
              <CheckCircle2 size={14} /> You&apos;ve voted
            </div>
          )}
        </div>
      </header>

      <div className={styles.grid}>
        <div className={styles.optionsCol}>
          <h2 className={styles.sectionTitle}>Compare Options</h2>
          <div className={styles.cardsRow}>
            {options.map((opt) => (
              <Card
                key={opt.id}
                variant={selectedOpt === opt.id ? 'liquid' : 'glass'}
                className={`${styles.optionCard} ${selectedOpt === opt.id ? styles.selected : ''}`}
                onClick={() => !isPending && setSelectedOpt(opt.id)}
              >
                {selectedOpt === opt.id && <div className={styles.selectedGlow} />}
                <div className={styles.optionHeader}>
                  <h3 className={styles.optionLabel}>{opt.title}</h3>
                  <div className={styles.radioGroup}>
                    <div className={`${styles.radio} ${selectedOpt === opt.id ? styles.radioActive : ''}`} />
                  </div>
                </div>
                <div className={styles.optionContent}>
                  <div className={styles.imagePlaceholder}>
                    <FileIcon />
                    {opt.display_order === 0 ? 'Primary Option' : 'Alternative Option'}
                  </div>
                  {opt.description && <p className={styles.optionDesc}>{opt.description}</p>}
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className={styles.voteCol}>
          <Card className={styles.voteCard} variant="liquid">
            <h2 className={styles.voteTitle}>{isAlreadyVoted ? 'Update Your Vote' : 'Your Evaluation'}</h2>

            <div className={styles.voteBlock}>
              <label className={styles.label}>Selected Option</label>
              <div className={styles.selectionReadout}>
                {selectedOpt
                  ? options.find(o => o.id === selectedOpt)?.title
                  : <span className={styles.placeholder}>Select an option to the left...</span>
                }
              </div>
            </div>

            {poll.requires_confidence && (
              <div className={styles.voteBlock}>
                <div className={styles.labelRow}>
                  <label className={styles.label}>Confidence Score</label>
                  <span className={styles.percentValue}>{confidence}%</span>
                </div>
                <input
                  type="range"
                  min="0" max="100"
                  value={confidence}
                  onChange={(e) => setConfidence(Number(e.target.value))}
                  className={styles.slider}
                  disabled={isPending}
                />
                <div className={styles.sliderScale}>
                  <span>Low</span>
                  <span>High</span>
                </div>
                {confidence < 40 && (
                  <div className={styles.warningBox}>
                    <AlertTriangle size={14} />
                    <span>Low confidence triggers a follow-up review.</span>
                  </div>
                )}
              </div>
            )}

            <div className={styles.voteBlock}>
              <label className={styles.label}>
                <MessageSquare size={14} /> Reasoning {poll.requires_reasoning ? '(Required)' : '(Optional)'}
              </label>
              <textarea
                rows={4}
                className={styles.textarea}
                placeholder="Why did you choose this? Did you spot any risks?"
                value={reasoning}
                onChange={e => setReasoning(e.target.value)}
                disabled={isPending}
              />
            </div>

            <div className={styles.impactPreview}>
              <div className={styles.impactTitle}>Your Role</div>
              <p>{userDesignation} · Vote recorded under your designation</p>
            </div>

            {error && <div className={styles.warningBox}><AlertTriangle size={14} /><span>{error}</span></div>}

            <Button
              fullWidth
              size="lg"
              className={styles.submitVoteBtn}
              onClick={handleSubmit}
              disabled={isPending || !selectedOpt}
            >
              {isPending
                ? <><Loader2 size={18} className={styles.spinner} /> Submitting...</>
                : <><Send size={18} /> {isAlreadyVoted ? 'Update Vote' : 'Submit Decision'}</>
              }
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

function FileIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
      <circle cx="8.5" cy="8.5" r="1.5"></circle>
      <polyline points="21 15 16 10 5 21"></polyline>
    </svg>
  )
}
