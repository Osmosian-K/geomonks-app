import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function SetupProfile({ session, onComplete }) {
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter at least 2 characters.')
      return
    }
    setSaving(true)
    await supabase.from('profiles')
      .update({ display_name: name.trim() })
      .eq('id', session.user.id)
    setSaving(false)
    onComplete(name.trim())
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .setup-wrapper {
          min-height: 100vh;
          background: #f0f2f5;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter Tight', sans-serif;
        }
        .setup-card {
          background: #fff;
          border: 1px solid #eee;
          border-radius: 20px;
          padding: 48px 40px;
          width: 100%;
          max-width: 420px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.07);
          text-align: center;
        }
        .setup-icon {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #ff6b00, #ff9500);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          margin: 0 auto 20px auto;
          box-shadow: 0 4px 16px rgba(255,107,0,0.25);
        }
        .setup-title {
          font-size: 22px;
          font-weight: 800;
          color: #111;
          margin-bottom: 8px;
          letter-spacing: -0.3px;
        }
        .setup-subtitle {
          font-size: 14px;
          color: #999;
          margin-bottom: 32px;
          line-height: 1.5;
        }
        .setup-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          text-align: left;
        }
        .setup-input {
          width: 100%;
          padding: 13px 16px;
          border-radius: 10px;
          border: 1px solid #e0e0e0;
          background: #fafafa;
          color: #111;
          font-size: 15px;
          font-family: 'Inter Tight', sans-serif;
          font-weight: 500;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s, box-shadow 0.2s;
          margin-bottom: 6px;
        }
        .setup-input:focus {
          border-color: #ff6b00;
          box-shadow: 0 0 0 3px rgba(255,107,0,0.1);
          background: #fff;
        }
        .setup-error {
          font-size: 12px;
          color: #e53935;
          margin-bottom: 16px;
          text-align: left;
        }
        .setup-btn {
          width: 100%;
          padding: 14px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #ff6b00, #ff9500);
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          margin-top: 8px;
          box-shadow: 0 4px 16px rgba(255,107,0,0.25);
          transition: opacity 0.2s, transform 0.1s;
        }
        .setup-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .setup-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
      `}</style>

      <div className="setup-wrapper">
        <div className="setup-card">
          <div className="setup-icon">⛏</div>
          <div className="setup-title">Welcome to GeoMonks!</div>
          <p className="setup-subtitle">
            Before you dive in, set your display name so your fellow monks know who you are.
          </p>
          <label className="setup-label">Your Display Name</label>
          <input
            className="setup-input"
            type="text"
            placeholder="e.g. Alex Morrison"
            value={name}
            onChange={e => { setName(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
          />
          {error && <div className="setup-error">{error}</div>}
          <button
            className="setup-btn"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Enter Community →'}
          </button>
        </div>
      </div>
    </>
  )
}