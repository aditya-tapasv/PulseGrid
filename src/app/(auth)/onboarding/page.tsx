'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Layers, Loader2, CheckCircle } from 'lucide-react'
import styles from './page.module.css'
import { onboardUser } from '@/app/actions/onboarding'

const DESIGNATIONS = ['PM', 'Designer', 'Developer', 'Researcher', 'Founder', 'Other'] as const
const PRIMARY_TEAMS = ['Product', 'Design', 'Engineering']

export default function OnboardingPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedDesignation, setSelectedDesignation] = useState<string>('')
  const [selectedTeam, setSelectedTeam] = useState<string>('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    // Inject controlled fields that may not have `name` attributes directly
    formData.set('designation', selectedDesignation)
    formData.set('primaryTeam', selectedTeam)

    const result = await onboardUser(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className={styles.wrapper}>
      <Card variant="liquid" className={styles.onboardCard}>
        <div className={styles.header}>
          <div className={styles.logoBadge}>
            <Layers size={28} />
          </div>
          <h1 className={styles.title}>Set Up Your Workspace</h1>
          <p className={styles.subtitle}>This takes 30 seconds. You can change everything later.</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {/* Profile */}
          <div className={styles.section}>
            <h3 className={styles.sectionLabel}>Your Profile</h3>
            <div className={styles.inputGroup}>
              <label>Your Name</label>
              <input name="fullName" type="text" placeholder="Alex Johnson" className={styles.glassInput} required disabled={loading} />
            </div>
          </div>

          {/* Role */}
          <div className={styles.section}>
            <h3 className={styles.sectionLabel}>Your Role</h3>
            <div className={styles.chipGrid}>
              {DESIGNATIONS.map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDesignation(d)}
                  className={`${styles.chip} ${selectedDesignation === d ? styles.chipActive : ''}`}
                  disabled={loading}
                >
                  {selectedDesignation === d && <CheckCircle size={14} />}
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Workspace */}
          <div className={styles.section}>
            <h3 className={styles.sectionLabel}>Workspace Name</h3>
            <div className={styles.inputGroup}>
              <input name="workspaceName" type="text" placeholder="e.g., Acme Product Team" className={styles.glassInput} required disabled={loading} />
            </div>
          </div>

          {/* Primary Team */}
          <div className={styles.section}>
            <h3 className={styles.sectionLabel}>Your Primary Team</h3>
            <div className={styles.teamGrid}>
              {PRIMARY_TEAMS.map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTeam(t)}
                  className={`${styles.teamChip} ${selectedTeam === t ? styles.chipActive : ''}`}
                  disabled={loading}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {error && <div className={styles.errorBox}>{error}</div>}

          <Button
            fullWidth
            size="lg"
            className={styles.submitBtn}
            disabled={loading || !selectedDesignation || !selectedTeam}
          >
            {loading
              ? <><Loader2 size={16} className={styles.spinner} /> Creating workspace...</>
              : 'Launch Workspace →'
            }
          </Button>
        </form>
      </Card>
    </div>
  )
}
