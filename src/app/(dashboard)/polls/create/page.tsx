'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AlignLeft, Layout, Settings2, FileImage, Calendar, ArrowRight, ShieldCheck, Loader2, Minus, Plus } from 'lucide-react'
import styles from './page.module.css'
import { createPoll, type CreatePollInput } from '@/app/actions/polls'
import type { PollType } from '@/lib/types'

const POLL_TYPES: { id: PollType; name: string; icon: typeof Layout }[] = [
  { id: 'ai_comparison', name: 'AI Output Comparison', icon: Layout },
  { id: 'trade_off', name: 'Trade-off Poll', icon: AlignLeft },
  { id: 'priority', name: 'Priority Ranking', icon: Layout },
  { id: 'feasibility', name: 'Feasibility Review', icon: Settings2 },
]

const DEADLINE_OPTIONS = [
  { label: '24 Hours', hours: 24 },
  { label: '48 Hours', hours: 48 },
  { label: '1 Week', hours: 168 },
  { label: 'No Deadline', hours: 0 },
]

export default function CreatePollPage() {
  const [activeType, setActiveType] = useState<PollType>('ai_comparison')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [requireConfidence, setRequireConfidence] = useState(true)
  const [requireReasoning, setRequireReasoning] = useState(false)
  const [deadlineHours, setDeadlineHours] = useState(24)
  const [options, setOptions] = useState([
    { title: '', description: '' },
    { title: '', description: '' },
  ])

  function addOption() {
    if (options.length < 6) setOptions([...options, { title: '', description: '' }])
  }

  function removeOption(i: number) {
    if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i))
  }

  function updateOption(i: number, field: 'title' | 'description', value: string) {
    const updated = [...options]
    updated[i][field] = value
    setOptions(updated)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const title = (formData.get('title') as string).trim()
    const description = (formData.get('description') as string).trim()

    if (!title) { setError('Poll title is required'); setLoading(false); return }
    const filledOptions = options.filter(o => o.title.trim())
    if (filledOptions.length < 2) { setError('At least 2 options are required'); setLoading(false); return }

    const input: CreatePollInput = {
      title,
      description,
      pollType: activeType,
      isAnonymous,
      requireConfidence,
      requireReasoning,
      deadlineHours,
      options: filledOptions,
    }

    const result = await createPoll(input)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
    // On success, server redirects to /polls/[id]
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Create New Decision Poll</h1>
          <p className={styles.subtitle}>Configure weighted voting, gather feedback, and define deadlines.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <div className={styles.builderGrid}>
          <div className={styles.mainCol}>

            <Card className={styles.builderCard}>
              <h2 className={styles.sectionTitle}>
                <AlignLeft size={18} className={styles.icon} />
                Basic Information
              </h2>
              <div className={styles.formGroup}>
                <label>Poll Title *</label>
                <input name="title" type="text" placeholder="e.g., Select the best onboarding flow variant" className={styles.glassInput} required disabled={loading} />
              </div>
              <div className={styles.formGroup}>
                <label>Context / Description (Optional)</label>
                <textarea name="description" rows={3} placeholder="Provide necessary context..." className={styles.glassInput} disabled={loading} />
              </div>

              <div className={styles.formGroup}>
                <label>Poll Type</label>
                <div className={styles.typeGrid}>
                  {POLL_TYPES.map(type => {
                    const Icon = type.icon
                    return (
                      <div
                        key={type.id}
                        className={`${styles.typeOption} ${activeType === type.id ? styles.activeType : ''}`}
                        onClick={() => !loading && setActiveType(type.id)}
                      >
                        <Icon size={20} className={styles.typeIcon} />
                        <span>{type.name}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Card>

            <Card className={styles.builderCard} variant="liquid">
              <h2 className={styles.sectionTitle}>
                <FileImage size={18} className={styles.icon} />
                Options & Attachments
              </h2>
              <p className={styles.helpText}>Add the AI outputs or design options you want the team to compare.</p>

              <div className={styles.optionsList}>
                {options.map((opt, i) => (
                  <div key={i} className={styles.optionItem}>
                    <div className={styles.optionDetails}>
                      <div className={styles.optionHeaderRow}>
                        <div className={styles.optionLabel}>Option {String.fromCharCode(65 + i)}</div>
                        {options.length > 2 && (
                          <button type="button" onClick={() => removeOption(i)} className={styles.removeBtn}>
                            <Minus size={14} />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder={`Option ${String.fromCharCode(65 + i)} title...`}
                        className={styles.glassInput}
                        value={opt.title}
                        onChange={e => updateOption(i, 'title', e.target.value)}
                        disabled={loading}
                      />
                      <input
                        type="text"
                        placeholder="Brief description (optional)"
                        className={styles.glassInput}
                        value={opt.description}
                        onChange={e => updateOption(i, 'description', e.target.value)}
                        disabled={loading}
                      />
                    </div>
                  </div>
                ))}
                {options.length < 6 && (
                  <Button type="button" variant="secondary" size="sm" onClick={addOption} disabled={loading}>
                    <Plus size={14} /> Add Option
                  </Button>
                )}
              </div>
            </Card>

            {error && <div className={styles.errorBox}>{error}</div>}
          </div>

          <div className={styles.sideCol}>
            <Card className={styles.settingsCard}>
              <h3 className={styles.sideTitle}><Calendar size={16} /> Deadline</h3>
              <div className={styles.deadlineGrid}>
                {DEADLINE_OPTIONS.map(d => (
                  <button
                    key={d.hours}
                    type="button"
                    className={`${styles.deadlineChip} ${deadlineHours === d.hours ? styles.chipActive : ''}`}
                    onClick={() => setDeadlineHours(d.hours)}
                    disabled={loading}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className={styles.divider} />

              <h3 className={styles.sideTitle}><ShieldCheck size={16} /> Voting Rules</h3>
              <div className={styles.toggleList}>
                <div className={styles.toggleItem}>
                  <span>Anonymous Voting</span>
                  <input type="checkbox" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} disabled={loading} />
                </div>
                <div className={styles.toggleItem}>
                  <span>Require Confidence Score</span>
                  <input type="checkbox" checked={requireConfidence} onChange={e => setRequireConfidence(e.target.checked)} disabled={loading} />
                </div>
                <div className={styles.toggleItem}>
                  <span>Require Reasoning</span>
                  <input type="checkbox" checked={requireReasoning} onChange={e => setRequireReasoning(e.target.checked)} disabled={loading} />
                </div>
              </div>
            </Card>

            <Button fullWidth size="lg" className={styles.publishBtn} disabled={loading}>
              {loading ? <><Loader2 size={16} className={styles.spinner} /> Creating...</> : <>Launch Poll <ArrowRight size={18} /></>}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
