import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'signup' | 'pending' | 'rejected'
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignUp = async () => {
    if (!fullName.trim() || !username.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    setError('')

    // Check if username is taken
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('username_handle', username.trim().toLowerCase())
      .single()

    if (existing) {
      setError('This username is already taken. Please choose another.')
      setLoading(false)
      return
    }

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    // Create profile with pending status
    await supabase.from('profiles').insert({
      id: data.user.id,
      full_name: fullName.trim(),
      display_name: fullName.trim(),
      username_handle: username.trim().toLowerCase(),
      approval_status: 'pending',
      points: 0,
      joined_groups: []
    })

    setLoading(false)
    setMode('pending')
  }

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }
    setLoading(true)
    setError('')

    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email, password })

    if (loginError) {
      setError(loginError.message)
      setLoading(false)
      return
    }

    // Check approval status
    const { data: profile } = await supabase
      .from('profiles')
      .select('approval_status')
      .eq('id', data.user.id)
      .single()

    if (profile?.approval_status === 'pending') {
      await supabase.auth.signOut()
      setMode('pending')
      setLoading(false)
      return
    }

    if (profile?.approval_status === 'rejected') {
      await supabase.auth.signOut()
      setMode('rejected')
      setLoading(false)
      return
    }

    setLoading(false)
    // approved — App.jsx will handle the redirect
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .auth-page {
          min-height: 100vh;
          display: flex;
          font-family: 'Space Grotesk', sans-serif;
          background: #f5f5f0;
        }

        .auth-left {
          flex: 1;
          background: #0a0a08;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 52px;
          position: relative;
          overflow: hidden;
        }

        .auth-left-lines {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
        }

        .auth-left-accent {
          position: absolute;
          bottom: -80px; left: -80px;
          width: 480px; height: 480px;
          background: radial-gradient(circle, rgba(255,107,0,0.1) 0%, transparent 65%);
          pointer-events: none;
        }

        .auth-logo {
          display: flex;
          align-items: center;
          gap: 14px;
          position: relative;
          z-index: 1;
        }

        .auth-logo-mark {
          width: 38px; height: 38px;
          background: #ff6b00;
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          display: flex; align-items: center; justify-content: center;
          font-size: 18px;
        }

        .auth-logo-name {
          font-family: 'Space Mono', monospace;
          font-size: 18px; font-weight: 700;
          color: #ffffff; letter-spacing: 0.5px;
        }

        .auth-logo-name span { color: #ff6b00; }

        .auth-left-main { position: relative; z-index: 1; }

        .auth-left-eyebrow {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #ff6b00;
          letter-spacing: 3px; text-transform: uppercase;
          margin-bottom: 20px;
          display: flex; align-items: center; gap: 10px;
        }

        .auth-left-eyebrow::before {
          content: '';
          display: inline-block;
          width: 24px; height: 1px; background: #ff6b00;
        }

        .auth-left-h1 {
          font-size: 42px; font-weight: 700;
          color: #ffffff; line-height: 1.1;
          letter-spacing: -1.5px; margin-bottom: 20px;
        }

        .auth-left-h1 span {
          color: transparent;
          -webkit-text-stroke: 1px rgba(255,255,255,0.3);
        }

        .auth-left-body {
          font-size: 16px; color: #fff;
          line-height: 1.3; max-width: 320px;
          margin-bottom: 48px;
        }

        .auth-metrics {
          display: flex; gap: 0;
          border: 1px solid #b7b7af;
          border-radius: 4px; overflow: hidden;
          width: fit-content;
        }

        .auth-metric {
          padding: 16px 28px;
          border-right: 1px solid #b7b7af;
        }

        .auth-metric:last-child { border-right: none; }

        .auth-metric-val {
          font-family: 'Space Mono', monospace;
          font-size: 22px; font-weight: 700;
          color: #ff6b00; letter-spacing: -0.5px;
        }

        .auth-metric-key {
          font-size: 10px; color: #b7b7af;
          font-weight: 500; text-transform: uppercase;
          letter-spacing: 0.8px; margin-top: 3px;
        }

        .auth-left-bottom {
          position: relative; z-index: 1;
          display: flex; align-items: center; gap: 20px;
        }

        .auth-left-tag {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #2a2a28;
          letter-spacing: 1.2px; text-transform: uppercase;
        }

        .auth-left-sep { width: 1px; height: 12px; background: #2a2a28; }

        .auth-right {
          width: 520px; flex-shrink: 0;
          display: flex; flex-direction: column;
          justify-content: center;
          padding: 64px 56px;
          background: #f5f5f0;
          position: relative;
        }

        .auth-right-corner {
          position: absolute; top: 0; right: 0;
          width: 80px; height: 80px;
          border-bottom: 1px solid #e0e0d8;
          border-left: 1px solid #e0e0d8;
          pointer-events: none;
        }

        .auth-right-corner-dot {
          position: absolute; top: 20px; right: 20px;
          width: 4px; height: 4px;
          background: #ff6b00; border-radius: 50%;
        }

        .auth-form-eyebrow {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #999;
          letter-spacing: 2px; text-transform: uppercase;
          margin-bottom: 12px;
        }

        .auth-form-title {
          font-size: 28px; font-weight: 700;
          color: #0a0a08; letter-spacing: -0.8px;
          margin-bottom: 6px;
        }

        .auth-form-sub {
          font-size: 14px; color: #888;
          margin-bottom: 36px; font-weight: 400;
        }

        .auth-field { margin-bottom: 18px; }

        .auth-field-label {
          font-family: 'Space Mono', monospace;
          font-size: 10px; font-weight: 700;
          color: #555; letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 8px; display: block;
        }

        .auth-field-input {
          width: 100%; padding: 13px 16px;
          background: #ffffff;
          border: 1px solid #e0e0d8;
          border-radius: 3px;
          font-size: 14px;
          font-family: 'Space Grotesk', sans-serif;
          color: #0a0a08; outline: none;
          transition: all 0.15s; display: block;
        }

        .auth-field-input::placeholder { color: #c8c8c0; }

        .auth-field-input:focus {
          border-color: #0a0a08;
          box-shadow: 3px 3px 0 #0a0a08;
        }

        .auth-field-hint {
          font-size: 11px; color: #aaa;
          margin-top: 5px;
          font-family: 'Space Mono', monospace;
        }

        .auth-submit {
          width: 100%; padding: 14px 24px;
          background: #0a0a08;
          border: 1px solid #0a0a08;
          color: #f5f5f0;
          font-size: 13px; font-weight: 700;
          font-family: 'Space Grotesk', sans-serif;
          letter-spacing: 1px; text-transform: uppercase;
          cursor: pointer; border-radius: 3px;
          margin-top: 8px; transition: all 0.15s;
          display: flex; align-items: center;
          justify-content: center; gap: 10px;
        }

        .auth-submit:hover { background: #ff6b00; border-color: #ff6b00; }
        .auth-submit:disabled { opacity: 0.4; cursor: not-allowed; }

        .auth-sep {
          display: flex; align-items: center;
          gap: 16px; margin: 24px 0;
        }

        .auth-sep-line { flex: 1; height: 1px; background: #e0e0d8; }

        .auth-sep-text {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #bbb; letter-spacing: 1px;
        }

        .auth-toggle { font-size: 13px; color: #888; text-align: center; }

        .auth-toggle-link {
          color: #0a0a08; font-weight: 700;
          cursor: pointer; margin-left: 6px;
          text-decoration: underline;
          text-underline-offset: 3px;
          transition: color 0.15s;
        }

        .auth-toggle-link:hover { color: #ff6b00; }

        .auth-error {
          margin-top: 16px; padding: 12px 16px;
          background: #fff0f0;
          border: 1px solid #ffcfcf;
          border-radius: 3px; color: #cc0000;
          font-size: 12px;
          font-family: 'Space Mono', monospace;
        }

        /* PENDING / REJECTED SCREENS */
        .auth-status-screen {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          text-align: center; padding: 20px 0;
        }

        .auth-status-icon {
          width: 72px; height: 72px; border-radius: 50%;
          display: flex; align-items: center;
          justify-content: center; font-size: 32px;
          margin-bottom: 24px;
        }

        .auth-status-icon.pending {
          background: #fff7f0;
          border: 2px solid #ffd4b0;
        }

        .auth-status-icon.rejected {
          background: #fff0f0;
          border: 2px solid #ffcfcf;
        }

        .auth-status-title {
          font-size: 22px; font-weight: 700;
          color: #0a0a08; letter-spacing: -0.5px;
          margin-bottom: 10px;
        }

        .auth-status-desc {
          font-size: 14px; color: #888;
          line-height: 1.7; max-width: 300px;
          margin-bottom: 28px;
        }

        .auth-status-back {
          font-size: 12px;
          font-family: 'Space Mono', monospace;
          color: #aaa; cursor: pointer;
          letter-spacing: 0.5px;
          transition: color 0.15s;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .auth-status-back:hover { color: #ff6b00; }

        .auth-status-steps {
          display: flex; flex-direction: column;
          gap: 10px; margin-bottom: 28px;
          width: 100%; max-width: 300px;
        }

        .auth-status-step {
          display: flex; align-items: center;
          gap: 10px; font-size: 13px; color: #555;
          text-align: left;
        }

        .auth-status-step-num {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #ff6b00;
          font-weight: 700; min-width: 20px;
        }

        .auth-admin-link {
          font-size: 11px; color: #ccc;
          text-align: center; margin-top: 28px;
          cursor: pointer; font-family: 'Space Mono', monospace;
          letter-spacing: 1px; transition: color 0.15s;
        }

        .auth-admin-link:hover { color: #ff6b00; }

        @media (max-width: 860px) {
          .auth-left { display: none; }
          .auth-right { width: 100%; padding: 48px 32px; }
        }
      `}</style>

      <div className="auth-page">

        {/* LEFT PANEL */}
        <div className="auth-left">
          <div className="auth-left-lines" />
          <div className="auth-left-accent" />

          <div className="auth-logo">
            <img src="/geomonks.svg" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            <div className="auth-logo-name">GEO<span>MONKS</span></div>
          </div>

          <div className="auth-left-main">
            <div className="auth-left-eyebrow">Community Platform</div>
            <div className="auth-left-h1">
              Organic Growth<br />
              for the <span>Mining</span><br />
              Industry
            </div>
            <p className="auth-left-body">
              A coordinated community of geoscience professionals driving
              authentic engagement for mining and mineral processing companies
              across LinkedIn.
            </p>
            <div className="auth-metrics">
              <div className="auth-metric">
                <div className="auth-metric-val">15+</div>
                <div className="auth-metric-key">LI Groups</div>
              </div>
              <div className="auth-metric">
                <div className="auth-metric-val">AI</div>
                <div className="auth-metric-key">Powered</div>
              </div>
              <div className="auth-metric">
                <div className="auth-metric-val">100%</div>
                <div className="auth-metric-key">Organic</div>
              </div>
            </div>
          </div>

          <div className="auth-left-bottom">
            <div className="auth-left-tag">Mining</div>
            <div className="auth-left-sep" />
            <div className="auth-left-tag">Geoscience</div>
            <div className="auth-left-sep" />
            <div className="auth-left-tag">Ethical Sourcing</div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="auth-right">
          <div className="auth-right-corner" />
          <div className="auth-right-corner-dot" />

          {/* PENDING SCREEN */}
          {mode === 'pending' && (
            <div className="auth-status-screen">
              <div className="auth-status-icon pending">⏳</div>
              <div className="auth-status-title">Awaiting Approval</div>
              <p className="auth-status-desc">
                Your registration has been submitted. An admin will review
                and approve your account shortly.
              </p>
              <div className="auth-status-steps">
                {[
                  'Your application has been received',
                  'Admin will review your profile',
                  'You will gain access once approved',
                ].map((step, i) => (
                  <div key={i} className="auth-status-step">
                    <span className="auth-status-step-num">0{i + 1}</span>
                    {step}
                  </div>
                ))}
              </div>
              <span
                className="auth-status-back"
                onClick={() => setMode('login')}
              >
                ← Back to Login
              </span>
            </div>
          )}

          {/* REJECTED SCREEN */}
          {mode === 'rejected' && (
            <div className="auth-status-screen">
              <div className="auth-status-icon rejected">✕</div>
              <div className="auth-status-title">Application Declined</div>
              <p className="auth-status-desc">
                Unfortunately your registration was not approved at this time.
                Please contact the GeoMonks admin for more information.
              </p>
              <span
                className="auth-status-back"
                onClick={() => setMode('login')}
              >
                ← Back to Login
              </span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <>
              <div className="auth-form-eyebrow">Secure Access</div>
              <div className="auth-form-title">Welcome Back</div>
              <div className="auth-form-sub">Sign in to your GeoMonks dashboard</div>

              <div className="auth-field">
                <label className="auth-field-label">Email Address</label>
                <input
                  className="auth-field-input"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                />
              </div>

              <div className="auth-field">
                <label className="auth-field-label">Password</label>
                <input
                  className="auth-field-input"
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                />
              </div>

              <button
                className="auth-submit"
                onClick={handleLogin}
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In →'}
              </button>

              {error && <div className="auth-error">⚠ {error}</div>}

              <div className="auth-sep">
                <div className="auth-sep-line" />
                <div className="auth-sep-text">OR</div>
                <div className="auth-sep-line" />
              </div>

              <div className="auth-toggle">
                New to GeoMonks?
                <span
                  className="auth-toggle-link"
                  onClick={() => { setMode('signup'); setError('') }}
                >
                  Apply for Access
                </span>
              </div>

              <div
                className="auth-admin-link"
                onClick={() => window.location.href = '/admin'}
              >
                L3 Admin Access →
              </div>
            </>
          )}

          {/* SIGNUP FORM */}
          {mode === 'signup' && (
            <>
              <div className="auth-form-eyebrow">New Application</div>
              <div className="auth-form-title">Join GeoMonks</div>
              <div className="auth-form-sub">
                Apply for access — admin approval required
              </div>

              <div className="auth-field">
                <label className="auth-field-label">Full Name</label>
                <input
                  className="auth-field-input"
                  type="text"
                  placeholder="John Morrison"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label className="auth-field-label">Username</label>
                <input
                  className="auth-field-input"
                  type="text"
                  placeholder="johnmorrison"
                  value={username}
                  onChange={e => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                />
                <div className="auth-field-hint">Lowercase, no spaces</div>
              </div>

              <div className="auth-field">
                <label className="auth-field-label">Email Address</label>
                <input
                  className="auth-field-input"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label className="auth-field-label">Password</label>
                <input
                  className="auth-field-input"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>

              <button
                className="auth-submit"
                onClick={handleSignUp}
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Application →'}
              </button>

              {error && <div className="auth-error">⚠ {error}</div>}

              <div className="auth-sep">
                <div className="auth-sep-line" />
                <div className="auth-sep-text">OR</div>
                <div className="auth-sep-line" />
              </div>

              <div className="auth-toggle">
                Already have an account?
                <span
                  className="auth-toggle-link"
                  onClick={() => { setMode('login'); setError('') }}
                >
                  Sign In
                </span>
              </div>
            </>
          )}

        </div>
      </div>
    </>
  )
}