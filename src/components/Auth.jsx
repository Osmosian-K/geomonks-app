import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')

  const handleAuth = async () => {
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage(error.message)
      else {
        // Create a profile for the new user
        await supabase.from('profiles').insert({ id: data.user.id })
        setMessage('Account created! Logging you in...')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.message)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0f1117',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'sans-serif'
    }}>
      <div style={{
        background: '#1a1d27', padding: '40px', borderRadius: '12px',
        width: '100%', maxWidth: '400px', boxShadow: '0 0 40px rgba(0,0,0,0.4)'
      }}>
        <h1 style={{ color: '#7c6af7', textAlign: 'center', marginBottom: '4px' }}>GeoMonks</h1>
        <p style={{ color: '#888', textAlign: 'center', marginBottom: '32px', fontSize: '14px' }}>
          Community Marketing Platform
        </p>
        <input type="email" placeholder="Email" value={email}
          onChange={e => setEmail(e.target.value)} style={inputStyle} />
        <input type="password" placeholder="Password" value={password}
          onChange={e => setPassword(e.target.value)} style={inputStyle} />
        <button onClick={handleAuth} style={buttonStyle}>
          {isSignUp ? 'Create Account' : 'Log In'}
        </button>
        <p style={{ color: '#888', textAlign: 'center', fontSize: '14px', marginTop: '16px' }}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <span onClick={() => setIsSignUp(!isSignUp)}
            style={{ color: '#7c6af7', cursor: 'pointer', marginLeft: '6px' }}>
            {isSignUp ? 'Log In' : 'Sign Up'}
          </span>
        </p>
        {message && (
          <p style={{ color: '#f0a500', textAlign: 'center', marginTop: '16px', fontSize: '14px' }}>
            {message}
          </p>
        )}
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '12px', marginBottom: '16px',
  borderRadius: '8px', border: '1px solid #2e3140',
  background: '#0f1117', color: '#fff', fontSize: '14px', boxSizing: 'border-box'
}
const buttonStyle = {
  width: '100%', padding: '12px', borderRadius: '8px',
  border: 'none', background: '#7c6af7', color: '#fff',
  fontSize: '16px', fontWeight: 'bold', cursor: 'pointer'
}