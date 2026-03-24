'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import styles from './page.module.css'
import { Layers, Loader2 } from 'lucide-react'
import { signIn, signUp } from '@/app/actions/auth'

export default function LoginPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = mode === 'signin' ? await signIn(formData) : await signUp(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
    // On success, server redirects — no need to handle here
  }

  return (
    <div className={styles.wrapper}>
      <Card variant="liquid" className={styles.loginCard}>
        <div className={styles.header}>
          <div className={styles.logoBadge}>
            <Layers size={28} className={styles.icon} />
          </div>
          <h1 className={styles.title}>PulseGrid</h1>
          <p className={styles.subtitle}>
            {mode === 'signin' ? 'Sign in to your decision workspace' : 'Create your account'}
          </p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className={styles.inputGroup}>
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Your name"
                className="glass-panel"
                required
                disabled={loading}
              />
            </div>
          )}

          <div className={styles.inputGroup}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="name@company.com"
              className="glass-panel"
              required
              disabled={loading}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              className="glass-panel"
              required
              minLength={6}
              disabled={loading}
            />
          </div>

          {error && (
            <div className={styles.errorBox}>{error}</div>
          )}

          <Button fullWidth className={styles.submitBtn} disabled={loading}>
            {loading
              ? <><Loader2 size={16} className={styles.spinner} /> Processing...</>
              : mode === 'signin' ? 'Sign In' : 'Create Account'
            }
          </Button>
        </form>

        <div className={styles.switchMode}>
          {mode === 'signin' ? (
            <>Don&apos;t have an account?{' '}
              <button onClick={() => { setMode('signup'); setError(null) }} className={styles.switchLink}>
                Sign up
              </button>
            </>
          ) : (
            <>Already have an account?{' '}
              <button onClick={() => { setMode('signin'); setError(null) }} className={styles.switchLink}>
                Sign in
              </button>
            </>
          )}
        </div>
      </Card>
    </div>
  )
}
