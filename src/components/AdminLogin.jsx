import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState('')
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!username.trim() || !passcode.trim()) {
      setError('Please enter both username and passcode.')
      return
    }
    setLoading(true)
    setError('')

    const { data, error: dbError } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username.trim())
      .eq('passcode', passcode.trim())
      .single()

    if (dbError || !data) {
      setError('Invalid credentials. Please try again.')
      setLoading(false)
      return
    }

    onSuccess(data)
    setLoading(false)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .al-page {
          min-height: 100vh;
          background: #0a0a08;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Space Grotesk', sans-serif;
          position: relative;
          overflow: hidden;
        }

        .al-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
        }

        .al-glow {
          position: absolute;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(255,107,0,0.08) 0%, transparent 65%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .al-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 400px;
          padding: 48px 40px;
        }

        .al-eyebrow {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: #ff6b00;
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .al-eyebrow::before {
          content: '';
          display: inline-block;
          width: 20px;
          height: 1px;
          background: #ff6b00;
        }

        .al-title {
          font-size: 32px;
          font-weight: 700;
          color: #fff;
          letter-spacing: -1px;
          margin-bottom: 8px;
        }

        .al-title span { color: #ff6b00; }

        .al-sub {
          font-size: 14px;
          color: #d4cccc;
          margin-bottom: 40px;
        }

        .al-field {
          margin-bottom: 20px;
        }

        .al-label {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: #d4ccc;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          display: block;
          margin-bottom: 8px;
        }

        .al-input {
          width: 100%;
          padding: 13px 16px;
          background: #111110;
          border: 1px solid #222220;
          border-radius: 3px;
          color: #fff;
          font-size: 14px;
          font-family: 'Space Grotesk', sans-serif;
          outline: none;
          transition: all 0.15s;
          display: block;
        }

        .al-input::placeholder { color: #333; }

        .al-input:focus {
          border-color: #ff6b00;
          box-shadow: 0 0 0 2px rgba(255,107,0,0.1);
        }

        .al-btn {
          width: 100%;
          padding: 14px;
          background: #ff6b00;
          border: none;
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          font-family: 'Space Grotesk', sans-serif;
          letter-spacing: 1px;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: 3px;
          margin-top: 8px;
          transition: all 0.15s;
        }

        .al-btn:hover { background: #e55a00; }
        .al-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .al-error {
          margin-top: 16px;
          padding: 12px 16px;
          background: rgba(220,0,0,0.08);
          border: 1px solid rgba(220,0,0,0.2);
          border-radius: 3px;
          color: #ff4444;
          font-size: 13px;
          font-family: 'Space Mono', monospace;
        }

        .al-divider {
          height: 1px;
          background: #1a1a18;
          margin: 32px 0;
        }

        .al-back {
          text-align: center;
          font-size: 13px;
          color: #333;
          cursor: pointer;
          transition: color 0.15s;
        }

        .al-back:hover { color: #ff6b00; }
      `}</style>

      <div className="al-page">
        <div className="al-grid" />
        <div className="al-glow" />

        <div className="al-card">
          <div className="al-eyebrow">Level 3 Access</div>
          <div className="al-title">Admin<span>.</span></div>
          <div className="al-sub">GeoMonks Command Center</div>

          <div className="al-field">
            <label className="al-label">Username</label>
            <input
              className="al-input"
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <div className="al-field">
            <label className="al-label">Passcode</label>
            <input
              className="al-input"
              type="password"
              placeholder="••••••••"
              value={passcode}
              onChange={e => setPasscode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <button className="al-btn" onClick={handleLogin} disabled={loading}>
            {loading ? 'Authenticating...' : 'Access Command Center →'}
          </button>

          {error && <div className="al-error">⚠ {error}</div>}

          <div className="al-divider" />
          <div className="al-back" onClick={() => window.location.href = '/'}>
            ← Back to GeoMonks
          </div>
        </div>
      </div>
    </>
  )
}