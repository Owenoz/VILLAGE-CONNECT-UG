import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, MapPin, UserRound } from 'lucide-react'
import { supabase } from '../lib/supabase'
import './Auth.css'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError('')

    try {
      if (mode === 'register') {
        const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
        if (cleanUsername.length < 3) {
          throw new Error('Username must contain at least 3 valid characters.')
        }

        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              username: cleanUsername,
            },
          },
        })

        if (signupError) throw signupError

        if (!data.session) {
          setMessage('Account created. Check your email for a confirmation link, then sign in.')
        }
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (loginError) throw loginError
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <motion.section
        className="auth-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="auth-brand">
          <div className="auth-brand-mark">V</div>
          <div>
            <strong>village<span>connect</span></strong>
            <small>UGANDA</small>
          </div>
        </div>

        <span className="auth-eyebrow"><MapPin size={13} /> YOUR COMMUNITY, CONNECTED</span>
        <h1>{mode === 'login' ? 'Welcome back.' : 'Join your community.'}</h1>
        <p className="auth-description">
          {mode === 'login'
            ? 'Sign in to connect with your village.'
            : 'Create an account and connect with your neighbours.'}
        </p>

        <div className="auth-tabs">
          <button type="button" className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); setMessage('') }}>
            Sign in
          </button>
          <button type="button" className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError(''); setMessage('') }}>
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <label>Full name</label>
              <div className="auth-input">
                <UserRound size={17} />
                <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" required />
              </div>

              <label>Username</label>
              <div className="auth-input">
                <span>@</span>
                <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Choose a username" minLength={3} required />
              </div>
            </>
          )}

          <label>Email address</label>
          <div className="auth-input">
            <Mail size={17} />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <LockKeyhole size={17} />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
            <button type="button" className="auth-eye" onClick={() => setShowPassword(v => !v)}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          <button className="auth-submit" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign in to Village Connect' : 'Create my account'}
            {!busy && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="auth-terms">Village Connect Uganda · Connecting communities. Creating opportunities.</p>
      </motion.section>
    </main>
  )
}
