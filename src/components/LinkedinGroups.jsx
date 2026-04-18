import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

const GROUPS = [
  { name: 'Mining Australia', url: 'https://www.linkedin.com/groups/103036/', members: '18,000+', category: 'Australia' },
  { name: 'Mining & Metals Professionals', url: 'https://www.linkedin.com/groups/55660/', members: '120,000+', category: 'Global' },
  { name: 'Mineral Processing Engineers', url: 'https://www.linkedin.com/groups/3770337/', members: '45,000+', category: 'Technical' },
  { name: 'Geology & Earth Sciences', url: 'https://www.linkedin.com/groups/91541/', members: '80,000+', category: 'Science' },
  { name: 'Mining Industry Network', url: 'https://www.linkedin.com/groups/1780346/', members: '60,000+', category: 'Global' },
  { name: 'Gemstone & Mineral Collectors', url: 'https://www.linkedin.com/groups/4087556/', members: '22,000+', category: 'Gems' },
  { name: 'Mining Engineering Professionals', url: 'https://www.linkedin.com/groups/2071560/', members: '35,000+', category: 'Technical' },
  { name: 'African Mining Network', url: 'https://www.linkedin.com/groups/4366108/', members: '15,000+', category: 'Africa' },
  { name: 'Coal Mining Professionals', url: 'https://www.linkedin.com/groups/2150106/', members: '28,000+', category: 'Coal' },
  { name: 'Precious Metals & Mining', url: 'https://www.linkedin.com/groups/3245532/', members: '19,000+', category: 'Metals' },
  { name: 'Mineral Exploration Network', url: 'https://www.linkedin.com/groups/4021626/', members: '31,000+', category: 'Exploration' },
  { name: 'Mining Safety Professionals', url: 'https://www.linkedin.com/groups/3892090/', members: '42,000+', category: 'Safety' },
  { name: 'Latin America Mining', url: 'https://www.linkedin.com/groups/4198648/', members: '17,000+', category: 'Latin America' },
  { name: 'Geoscience & Remote Sensing', url: 'https://www.linkedin.com/groups/1834781/', members: '53,000+', category: 'Science' },
  { name: 'Gold Mining Professionals', url: 'https://www.linkedin.com/groups/3155636/', members: '24,000+', category: 'Metals' },
]

const CATEGORIES = ['All', 'Global', 'Technical', 'Science', 'Australia', 'Africa', 'Metals', 'Gems', 'Exploration', 'Safety', 'Coal', 'Latin America']

export default function LinkedinGroups({ session }) {
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [connected, setConnected] = useState(false)
  const [joinedGroups, setJoinedGroups] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProfile()
  }, [session])

  const fetchProfile = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('linkedin_url, joined_groups')
      .eq('id', session.user.id)
      .single()

    if (data) {
      setLinkedinUrl(data.linkedin_url || '')
      setConnected(!!data.linkedin_url)
      setJoinedGroups(data.joined_groups || [])
    }
    setLoading(false)
  }

  const saveLinkedin = async () => {
    if (!linkedinUrl.trim()) return
    setSaving(true)
    await supabase.from('profiles')
      .update({ linkedin_url: linkedinUrl })
      .eq('id', session.user.id)
    setSaving(false)
    setSaved(true)
    setConnected(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleJoin = async (groupName, groupUrl) => {
    // Open LinkedIn group in new tab
    window.open(groupUrl, '_blank')

    // Mark as joined locally and in database
    if (!joinedGroups.includes(groupName)) {
      const updated = [...joinedGroups, groupName]
      setJoinedGroups(updated)
      await supabase.from('profiles')
        .update({ joined_groups: updated })
        .eq('id', session.user.id)
    }
  }

  const filteredGroups = selectedCategory === 'All'
    ? GROUPS
    : GROUPS.filter(g => g.category === selectedCategory)

  const joinedCount = joinedGroups.length

  if (loading) return null

  return (
    <div style={{
      background: '#1a1d27', borderRadius: '12px',
      padding: '24px', border: '1px solid #2e3140', marginBottom: '24px'
    }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
        <h3 style={{ margin: 0, color: '#0077b5' }}>💼 LinkedIn Hub</h3>
        {joinedCount > 0 && (
          <span style={{
            background: '#0077b5', color: '#fff', fontSize: '12px',
            padding: '3px 10px', borderRadius: '20px', fontWeight: 'bold'
          }}>
            {joinedCount} joined
          </span>
        )}
      </div>
      <p style={{ color: '#888', fontSize: '13px', marginBottom: '24px' }}>
        Connect your LinkedIn and join relevant mining & geoscience groups in one click.
      </p>

      {/* LinkedIn Connect */}
      <div style={{
        background: '#0f1117', borderRadius: '10px', padding: '20px', marginBottom: '24px',
        border: `1px solid ${connected ? '#0077b5' : '#2e3140'}`
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <span style={{ fontSize: '20px' }}>🔗</span>
          <span style={{ color: connected ? '#0077b5' : '#aaa', fontWeight: 'bold', fontSize: '14px' }}>
            {connected ? 'LinkedIn Connected ✓' : 'Connect Your LinkedIn'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <input
            type="text"
            placeholder="https://linkedin.com/in/yourname"
            value={linkedinUrl}
            onChange={e => setLinkedinUrl(e.target.value)}
            style={{
              flex: 1, padding: '12px', borderRadius: '8px',
              border: `1px solid ${connected ? '#0077b5' : '#2e3140'}`,
              background: '#1a1d27', color: '#fff', fontSize: '14px'
            }}
          />
          <button onClick={saveLinkedin} style={{
            padding: '12px 24px', borderRadius: '8px', border: 'none',
            background: '#0077b5', color: '#fff', fontWeight: 'bold',
            cursor: 'pointer', fontSize: '14px', whiteSpace: 'nowrap'
          }}>
            {saving ? 'Saving...' : saved ? '✓ Saved!' : connected ? 'Update' : 'Connect'}
          </button>
        </div>
      </div>

      {/* Groups Section */}
      {connected ? (
        <>
          {/* Progress Bar */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: '13px', color: '#aaa', marginBottom: '8px'
            }}>
              <span>Groups joined</span>
              <span style={{ color: '#0077b5', fontWeight: 'bold' }}>
                {joinedCount} / {GROUPS.length}
              </span>
            </div>
            <div style={{ background: '#0f1117', borderRadius: '20px', height: '8px' }}>
              <div style={{
                background: '#0077b5',
                width: `${(joinedCount / GROUPS.length) * 100}%`,
                height: '8px', borderRadius: '20px',
                transition: 'width 0.4s ease'
              }} />
            </div>
          </div>

          {/* Category Filter */}
          <div style={{
            display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px'
          }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 14px', borderRadius: '20px', border: 'none',
                  background: selectedCategory === cat ? '#0077b5' : '#0f1117',
                  color: selectedCategory === cat ? '#fff' : '#888',
                  fontSize: '12px', cursor: 'pointer', fontWeight: selectedCategory === cat ? 'bold' : 'normal',
                  border: `1px solid ${selectedCategory === cat ? '#0077b5' : '#2e3140'}`
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Groups List */}
          <div style={{ display: 'grid', gap: '10px' }}>
            {filteredGroups.map((group) => {
              const isJoined = joinedGroups.includes(group.name)
              return (
                <div key={group.name} style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  background: isJoined ? '#0a1a2a' : '#0f1117',
                  borderRadius: '10px', padding: '14px 18px',
                  border: `1px solid ${isJoined ? '#0077b5' : '#2e3140'}`
                }}>

                  {/* Icon */}
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '8px',
                    background: isJoined ? '#0077b5' : '#1a1d27',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '18px', flexShrink: 0
                  }}>
                    {isJoined ? '✓' : '⛏'}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{ color: isJoined ? '#5bb8ff' : '#fff', fontSize: '14px', fontWeight: 'bold' }}>
                      {group.name}
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                      <span style={{ color: '#555', fontSize: '12px' }}>
                        👥 {group.members} members
                      </span>
                      <span style={{
                        color: '#555', fontSize: '12px', background: '#1a1d27',
                        padding: '1px 8px', borderRadius: '10px', border: '1px solid #2e3140'
                      }}>
                        {group.category}
                      </span>
                    </div>
                  </div>

                  {/* Join Button */}
                  <button
                    onClick={() => handleJoin(group.name, group.url)}
                    style={{
                      padding: '8px 20px', borderRadius: '8px', border: 'none',
                      background: isJoined ? 'transparent' : '#0077b5',
                      color: isJoined ? '#0077b5' : '#fff',
                      fontWeight: 'bold', cursor: 'pointer', fontSize: '13px',
                      border: isJoined ? '1px solid #0077b5' : 'none',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {isJoined ? '✓ Joined' : 'Join →'}
                  </button>

                </div>
              )
            })}
          </div>
        </>
      ) : (
        <div style={{
          textAlign: 'center', padding: '40px 20px',
          color: '#555', fontSize: '14px'
        }}>
          🔒 Connect your LinkedIn above to see groups to join
        </div>
      )}
    </div>
  )
}