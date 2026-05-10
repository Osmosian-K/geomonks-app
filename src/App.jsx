import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import SetupProfile from './components/SetupProfile'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [adminData, setAdminData] = useState(null)
  const [showAdminLogin, setShowAdminLogin] = useState(false)

  useEffect(() => {
    // Restore admin session
    const savedAdmin = localStorage.getItem('gm_admin')
    if (savedAdmin) setAdminData(JSON.parse(savedAdmin))

    // Check if admin route
    if (window.location.pathname === '/admin') {
      setShowAdminLogin(true)
    }

    // Get auth session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) fetchProfile(session.user.id)
      else setLoading(false)
    })

    // Listen to auth changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) fetchProfile(session.user.id)
      else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      listener?.subscription?.unsubscribe()
    }
  }, [])

  const fetchProfile = async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (!error) {
      setProfile(data)
    }
    setLoading(false)
  }

  const handleNameSet = (name) => {
    setProfile(prev => ({ ...prev, display_name: name }))
  }

  const handleAdminLogin = (admin) => {
    setAdminData(admin)
    localStorage.setItem('gm_admin', JSON.stringify(admin))
    setShowAdminLogin(false)
  }

  const handleAdminLogout = () => {
    setAdminData(null)
    localStorage.removeItem('gm_admin')
  }

  // ======================
  // 🔐 ADMIN FLOW
  // ======================
  if (adminData) {
    return <AdminDashboard admin={adminData} onLogout={handleAdminLogout} />
  }

  if (showAdminLogin) {
    return <AdminLogin onSuccess={handleAdminLogin} />
  }

  // ======================
  // ⏳ LOADING STATE
  // ======================
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f0f2f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter Tight, sans-serif',
        color: '#bbb',
        fontSize: '14px'
      }}>
        Loading...
      </div>
    )
  }

  // ======================
  // 🔑 AUTH FLOW
  // ======================
  if (!session) {
    return <Auth onAdminClick={() => setShowAdminLogin(true)} />
  }

  // ======================
  // 👤 PROFILE SETUP
  // ======================
  if (!profile?.display_name) {
    return <SetupProfile session={session} onComplete={handleNameSet} />
  }

  // ======================
  // 🚫 APPROVAL STATES
  // ======================
  if (profile?.approval_status === 'pending') {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f5f5f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Space Grotesk, sans-serif'
      }}>
        <div style={{ textAlign: 'center', padding: '48px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
          <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
            Awaiting Admin Approval
          </div>
          <div style={{ fontSize: '14px', color: '#888', marginBottom: '24px' }}>
            Your account is pending review.
          </div>
          <button
            onClick={() => supabase.auth.signOut()}
            style={{
              padding: '10px 24px',
              border: '1px solid #ccc',
              background: 'transparent',
              cursor: 'pointer'
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  if (profile?.approval_status === 'rejected') {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f5f5f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Space Grotesk, sans-serif'
      }}>
        <div style={{ textAlign: 'center', padding: '48px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>✕</div>
          <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
            Application Declined
          </div>
          <div style={{ fontSize: '14px', color: '#888', marginBottom: '24px' }}>
            Your registration was not approved.
          </div>
          <button
            onClick={() => supabase.auth.signOut()}
            style={{
              padding: '10px 24px',
              border: '1px solid #ccc',
              background: 'transparent',
              cursor: 'pointer'
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  // ======================
  // ✅ MAIN DASHBOARD
  // ======================
  return <Dashboard session={session} profile={profile} />
}