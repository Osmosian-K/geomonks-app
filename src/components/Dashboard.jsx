import { useState, useEffect } from 'react'
import ActivityFeed from './ActivityFeed'
import { supabase } from '../supabaseClient'
import LinkedinGroups from './LinkedinGroups'
import TaskList from './TaskList'

export default function Dashboard({ session }) {
  const [profile, setProfile] = useState(null)
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [points, setPoints] = useState(0)

  useEffect(() => {
    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()
      if (data) {
        setProfile(data)
        setLinkedinUrl(data.linkedin_url || '')
        setPoints(data.points || 0)
      }
    }
    fetchProfile()
  }, [session])

  const saveLinkedin = async () => {
    setSaving(true)
    await supabase.from('profiles')
      .update({ linkedin_url: linkedinUrl })
      .eq('id', session.user.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', fontFamily: 'sans-serif', color: '#fff' }}>

      {/* Top Nav */}
      <div style={{
        background: '#1a1d27', padding: '16px 32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid #2e3140'
      }}>
        <h2 style={{ color: '#7c6af7', margin: 0 }}>⛏ GeoMonks</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: '#f0a500', fontWeight: 'bold' }}>
            🏆 {points} pts
          </span>
          <button onClick={handleLogout} style={{
            background: 'transparent', border: '1px solid #2e3140',
            color: '#888', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer'
          }}>
            Log Out
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 16px' }}>

        {/* Welcome Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #2a1f6e, #1a1d27)',
          borderRadius: '12px', padding: '24px', marginBottom: '24px',
          border: '1px solid #3d2fa0'
        }}>
          <h2 style={{ margin: '0 0 8px 0' }}>Welcome to GeoMonks Community 👋</h2>
          <p style={{ color: '#aaa', margin: 0 }}>
            Complete tasks, earn points, and help grow the geoscience industry together.
          </p>
        </div>

        {/* LinkedIn Setup Card */}
        <div style={{
          background: '#1a1d27', borderRadius: '12px', padding: '24px',
          marginBottom: '24px', border: '1px solid #2e3140'
        }}>
          <h3 style={{ margin: '0 0 8px 0', color: '#7c6af7' }}>{/* LinkedIn Hub */}
          <LinkedinGroups session={session} /></h3>
          <p style={{ color: '#aaa', fontSize: '14px', marginBottom: '16px' }}>
            Add your LinkedIn profile URL to get started. You'll then be guided to join
            10-15 mining & geoscience groups to boost your reach.
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              placeholder="https://linkedin.com/in/yourname"
              value={linkedinUrl}
              onChange={e => setLinkedinUrl(e.target.value)}
              style={{
                flex: 1, padding: '12px', borderRadius: '8px',
                border: '1px solid #2e3140', background: '#0f1117',
                color: '#fff', fontSize: '14px'
              }}
            />
            <button onClick={saveLinkedin} style={{
              padding: '12px 24px', borderRadius: '8px', border: 'none',
              background: '#0077b5', color: '#fff', fontWeight: 'bold', cursor: 'pointer'
            }}>
              {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save'}
            </button>
          </div>
          {linkedinUrl && (
            <div style={{ marginTop: '20px' }}>
              <p style={{ color: '#aaa', fontSize: '13px', marginBottom: '12px' }}>
                👇 Join these LinkedIn groups to expand your network:
              </p>
              {[
                { name: 'Mining & Metals Professionals', url: 'https://www.linkedin.com/groups/55660/' },
                { name: 'Mineral Processing Engineers', url: 'https://www.linkedin.com/groups/3770337/' },
                { name: 'Geology & Earth Sciences', url: 'https://www.linkedin.com/groups/91541/' },
                { name: 'Mining Industry Network', url: 'https://www.linkedin.com/groups/1780346/' },
                { name: 'Gemstone & Mineral Collectors', url: 'https://www.linkedin.com/groups/4087556/' },
              ].map((group, i) => (
                <a key={i} href={group.url} target="_blank" rel="noreferrer" style={{
                  display: 'block', color: '#7c6af7', fontSize: '14px',
                  marginBottom: '8px', textDecoration: 'none'
                }}>
                  → {group.name}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Active Campaign: Fura Gems */}
        <div style={{
          background: '#1a1d27', borderRadius: '12px', padding: '24px',
          marginBottom: '24px', border: '1px solid #2e3140'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              background: '#2a1f6e', borderRadius: '8px', padding: '8px 16px',
              fontSize: '12px', color: '#a89cf7'
            }}>
              ACTIVE CAMPAIGN
            </div>
            <h3 style={{ margin: 0 }}>💎 Fura Gems</h3>
          </div>
          <p style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
            Fura Gems is a leading gemstone mining company focused on ethically sourced emeralds,
            rubies, and sapphires. Your mission is to help grow their presence on LinkedIn
            by engaging with their content and sharing their story with the mining community.
          </p>

          {/* Tasks */}
          <h4 style={{ color: '#fff', marginBottom: '16px' }}>📋 Your Tasks</h4>
          <TaskList session={session} onPointsUpdate={setPoints} />
        </div>

      </div>
      {/* Community Feed */}
      <ActivityFeed session={session} />
    </div>
  )
}