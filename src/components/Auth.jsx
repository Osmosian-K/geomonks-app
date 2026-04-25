import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAuth = async () => {
    setLoading(true)
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage(error.message)
      else {
        await supabase.from('profiles').insert({ id: data.user.id })
        setMessage('Account created! Logging you in...')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.message)
    }
    setLoading(false)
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

        /* LEFT PANEL */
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
          bottom: -80px;
          left: -80px;
          width: 480px;
          height: 480px;
          background: radial-gradient(circle, rgba(255,107,0,0.1) 0%, transparent 65%);
          pointer-events: none;
        }

        .auth-left-accent2 {
          position: absolute;
          top: 100px;
          right: -60px;
          width: 280px;
          height: 280px;
          background: radial-gradient(circle, rgba(255,200,0,0.04) 0%, transparent 65%);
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
          width: 36px;
          height: 36px;
          background: #ff6b00;
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
        }

        .auth-logo-name {
          font-family: 'Space Mono', monospace;
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.5px;
        }

        .auth-logo-name span { color: #ff6b00; }

        .auth-left-main {
          position: relative;
          z-index: 1;
        }

        .auth-left-eyebrow {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 400;
          color: #ff6b00;
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .auth-left-eyebrow::before {
          content: '';
          display: inline-block;
          width: 24px;
          height: 1px;
          background: #ff6b00;
        }

        .auth-left-h1 {
          font-size: 42px;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.1;
          letter-spacing: -1.5px;
          margin-bottom: 20px;
        }

        .auth-left-h1 span {
          color: transparent;
          -webkit-text-stroke: 1px rgba(255,255,255,0.3);
        }

        .auth-left-body {
          font-size: 14px;
          color: #555;
          line-height: 1.75;
          max-width: 320px;
          margin-bottom: 48px;
          font-weight: 400;
        }

        .auth-metrics {
          display: flex;
          gap: 0;
          border: 1px solid #1e1e1a;
          border-radius: 4px;
          overflow: hidden;
          width: fit-content;
        }

        .auth-metric {
          padding: 16px 28px;
          border-right: 1px solid #1e1e1a;
        }

        .auth-metric:last-child { border-right: none; }

        .auth-metric-val {
          font-family: 'Space Mono', monospace;
          font-size: 22px;
          font-weight: 700;
          color: #ff6b00;
          letter-spacing: -0.5px;
        }

        .auth-metric-key {
          font-size: 10px;
          color: #444;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-top: 3px;
        }

        .auth-left-bottom {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .auth-left-tag {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: #2a2a28;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .auth-left-sep {
          width: 1px;
          height: 12px;
          background: #2a2a28;
        }

        /* RIGHT PANEL */
        .auth-right {
          width: 500px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 64px 56px;
          background: #f5f5f0;
          position: relative;
        }

        .auth-right-corner {
          position: absolute;
          top: 0;
          right: 0;
          width: 80px;
          height: 80px;
          border-bottom: 1px solid #e0e0d8;
          border-left: 1px solid #e0e0d8;
          pointer-events: none;
        }

        .auth-right-corner-dot {
          position: absolute;
          top: 20px;
          right: 20px;
          width: 4px;
          height: 4px;
          background: #ff6b00;
          border-radius: 50%;
        }

        .auth-form-eyebrow {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: #999;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .auth-form-title {
          font-size: 28px;
          font-weight: 700;
          color: #0a0a08;
          letter-spacing: -0.8px;
          margin-bottom: 6px;
        }

        .auth-form-sub {
          font-size: 14px;
          color: #888;
          margin-bottom: 40px;
          font-weight: 400;
        }

        .auth-field {
          margin-bottom: 20px;
        }

        .auth-field-label {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          color: #555;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 8px;
          display: block;
        }

        .auth-field-input {
          width: 100%;
          padding: 13px 16px;
          background: #ffffff;
          border: 1px solid #e0e0d8;
          border-radius: 3px;
          font-size: 14px;
          font-family: 'Space Grotesk', sans-serif;
          color: #0a0a08;
          outline: none;
          transition: all 0.15s;
          display: block;
        }

        .auth-field-input::placeholder { color: #c8c8c0; }

        .auth-field-input:focus {
          border-color: #0a0a08;
          box-shadow: 3px 3px 0 #0a0a08;
        }

        .auth-submit {
          width: 100%;
          padding: 14px 24px;
          background: #0a0a08;
          border: 1px solid #0a0a08;
          color: #f5f5f0;
          font-size: 13px;
          font-weight: 700;
          font-family: 'Space Grotesk', sans-serif;
          letter-spacing: 1px;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: 3px;
          margin-top: 8px;
          transition: all 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .auth-submit:hover {
          background: #ff6b00;
          border-color: #ff6b00;
          color: #fff;
        }

        .auth-submit:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .auth-submit-arrow {
          font-size: 16px;
          transition: transform 0.15s;
        }

        .auth-submit:hover .auth-submit-arrow { transform: translateX(3px); }

        .auth-sep {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 24px 0;
        }

        .auth-sep-line {
          flex: 1;
          height: 1px;
          background: #e0e0d8;
        }

        .auth-sep-text {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: #bbb;
          letter-spacing: 1px;
        }

        .auth-toggle {
          font-size: 13px;
          color: #888;
          text-align: center;
        }

        .auth-toggle-link {
          color: #0a0a08;
          font-weight: 700;
          cursor: pointer;
          margin-left: 6px;
          text-decoration: underline;
          text-underline-offset: 3px;
          transition: color 0.15s;
        }

        .auth-toggle-link:hover { color: #ff6b00; }

        .auth-msg {
          margin-top: 16px;
          padding: 12px 16px;
          font-size: 13px;
          font-weight: 500;
          border-radius: 3px;
          text-align: center;
          font-family: 'Space Mono', monospace;
          letter-spacing: 0.3px;
        }

        .auth-msg.error {
          background: #fff0f0;
          border: 1px solid #ffcfcf;
          color: #cc0000;
        }

        .auth-msg.success {
          background: #f0fff4;
          border: 1px solid #b3e6c8;
          color: #1e7e45;
        }

        .auth-msg.info {
          background: #fffbf0;
          border: 1px solid #ffe0a0;
          color: #996600;
        }

        .auth-features {
          margin-top: 36px;
          border-top: 1px solid #e0e0d8;
          padding-top: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .auth-feature {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          color: #666;
        }

        .auth-feature-num {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: #ff6b00;
          font-weight: 700;
          min-width: 20px;
        }

        @media (max-width: 860px) {
          .auth-left { display: none; }
          .auth-right { width: 100%; padding: 48px 32px; }
        }
      `}</style>

      <div className="auth-page">

        {/* LEFT */}
        <div className="auth-left">
          <div className="auth-left-lines" />
          <div className="auth-left-accent" />
          <div className="auth-left-accent2" />

          <div className="auth-logo">
            <div className="auth-logo-mark">⛏</div>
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

        {/* RIGHT */}
        <div className="auth-right">
          <div className="auth-right-corner" />
          <div className="auth-right-corner-dot" />

          <div className="auth-form-eyebrow">
            {isSignUp ? 'New Account' : 'Secure Access'}
          </div>
          <div className="auth-form-title">
            {isSignUp ? 'Join GeoMonks' : 'Welcome Back'}
          </div>
          <div className="auth-form-sub">
            {isSignUp
              ? 'Create your account and start contributing'
              : 'Sign in to your community dashboard'}
          </div>

          <div className="auth-field">
            <label className="auth-field-label">Email Address</label>
            <input
              className="auth-field-input"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAuth()}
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
              onKeyDown={e => e.key === 'Enter' && handleAuth()}
            />
          </div>

          <button
            className="auth-submit"
            onClick={handleAuth}
            disabled={loading}
          >
            {loading ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
            {!loading && <span className="auth-submit-arrow">→</span>}
          </button>

          <div className="auth-sep">
            <div className="auth-sep-line" />
            <div className="auth-sep-text">OR</div>
            <div className="auth-sep-line" />
          </div>

          <div className="auth-toggle">
            {isSignUp ? 'Already have an account?' : 'New to GeoMonks?'}
            <span
              className="auth-toggle-link"
              onClick={() => { setIsSignUp(!isSignUp); setMessage('') }}
            >
              {isSignUp ? 'Sign In' : 'Create Account'}
            </span>
          </div>

          {message && (
            <div className={`auth-msg ${message.includes('created') || message.includes('Logging') ? 'success' : message.includes('Invalid') || message.includes('already') ? 'error' : 'info'}`}>
              {message}
            </div>
          )}

          {isSignUp && (
            <div className="auth-features">
              {[
                'AI-generated LinkedIn posts and DMs',
                'Join 15+ mining & geoscience groups',
                'Smart campaign notifications',
                'Earn points for organic engagement',
              ].map((f, i) => (
                <div key={i} className="auth-feature">
                  <span className="auth-feature-num">0{i + 1}</span>
                  {f}
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </>
  )
}