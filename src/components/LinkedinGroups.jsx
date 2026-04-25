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
  const [urlError, setUrlError] = useState('')
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [connected, setConnected] = useState(false)
  const [joinedGroups, setJoinedGroups] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchProfile() }, [session])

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

  // Validate LinkedIn URL
  const isValid =
    linkedinUrl.includes('linkedin.com/in/') &&
    linkedinUrl.length > 'https://linkedin.com/in/'.length + 2

  if (!isValid) {
    setUrlError('Please enter a valid LinkedIn profile URL. Example: https://linkedin.com/in/yourname')
    return
  }

  setUrlError('')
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
    window.open(groupUrl, '_blank')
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
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap');

        .li-root { font-family: 'Inter Tight', sans-serif; }

        .li-card {
          background: #ffffff;
          border: 1px solid #eeeeee;
          border-radius: 16px;
          padding: 28px;
          margin-bottom: 24px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }

        .li-header-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .li-title {
          font-size: 16px;
          font-weight: 700;
          color: #111;
        }

        .li-joined-badge {
          background: #e8f4fb;
          color: #d46722;
          font-size: 12px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 20px;
          border: 1px solid #b3d9ee;
        }

        .li-subtitle {
          font-size: 13px;
          color: #999;
          margin-bottom: 24px;
        }

        .li-connect-box {
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 24px;
          border: 1px solid #eeeeee;
          background: #f7f7f7;
        }

        .li-connect-box.connected {
          background: #f0f7fb;
          border-color: #b3d9ee;
        }

        .li-connect-label {
          font-size: 13px;
          font-weight: 700;
          color: #555;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .li-connect-label.connected { color: #0077b5; }

        .li-input {
          flex: 1;
          padding: 11px 14px;
          border-radius: 9px;
          border: 1px solid #e0e0e0;
          background: #fff;
          color: #111;
          font-size: 13px;
          font-family: 'Inter Tight', sans-serif;
          outline: none;
          transition: border-color 0.2s;
        }

        .li-input:focus { border-color: #0077b5; }
        .li-input::placeholder { color: #bbb; }

        .li-connect-btn {
          padding: 11px 22px;
          border-radius: 9px;
          border: none;
          background: #0077b5;
          color: #fff;
          font-weight: 700;
          font-size: 13px;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          white-space: nowrap;
          transition: opacity 0.2s;
        }

        .li-connect-btn:hover { opacity: 0.88; }

        .li-progress-label {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          color: #888;
          margin-bottom: 8px;
          font-weight: 500;
        }

        .li-progress-label span:last-child {
          color: #0077b5;
          font-weight: 700;
        }

        .li-progress-track {
          background: #f0f0f0;
          border-radius: 20px;
          height: 7px;
          margin-bottom: 20px;
        }

        .li-progress-fill {
          background: linear-gradient(90deg, #0077b5, #00a0dc);
          height: 7px;
          border-radius: 20px;
          transition: width 0.4s ease;
        }

        .li-filter-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .li-filter-btn {
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid #e0e0e0;
          background: #f7f7f7;
          color: #888;
        }

        .li-filter-btn.active {
          background: #0077b5;
          border-color: #0077b5;
          color: #fff;
        }

        .li-group-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          border-radius: 11px;
          margin-bottom: 8px;
          border: 1px solid #eeeeee;
          background: #fafafa;
          transition: box-shadow 0.2s;
        }

        .li-group-row:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

        .li-group-row.joined {
          background: #f0f7fb;
          border-color: #b3d9ee;
        }

        .li-group-icon {
          width: 40px;
          height: 40px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
          flex-shrink: 0;
        }

        .li-group-icon.joined { background: #0077b5; color: #fff; }
        .li-group-icon.pending { background: #f0f0f0; }

        .li-group-name {
          font-size: 14px;
          font-weight: 700;
        }

        .li-group-name.joined { color: #0077b5; }
        .li-group-name.pending { color: #111; }

        .li-group-meta {
          display: flex;
          gap: 10px;
          margin-top: 4px;
          align-items: center;
        }

        .li-group-members {
          font-size: 12px;
          color: #aaa;
        }

        .li-group-cat {
          font-size: 11px;
          color: #aaa;
          background: #f0f0f0;
          padding: 2px 8px;
          border-radius: 10px;
          font-weight: 600;
        }

        .li-join-btn {
          padding: 8px 18px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s;
        }

        .li-join-btn.pending {
          background: #0077b5;
          border: none;
          color: #fff;
          box-shadow: 0 2px 6px rgba(0,119,181,0.2);
        }

        .li-join-btn.pending:hover { opacity: 0.88; }

        .li-join-btn.joined {
          background: transparent;
          border: 1px solid #0077b5;
          color: #0077b5;
        }

        .li-locked {
          text-align: center;
          padding: 40px 20px;
          color: #bbb;
          font-size: 14px;
        }
      `}</style>

      <div className="li-root">
        <div className="li-card">

          {/* Header */}
          <div className="li-header-row">
            <div className="li-title">LinkedIn Hub</div>
            {joinedCount > 0 && (
              <span className="li-joined-badge">{joinedCount} joined</span>
            )}
          </div>
          <div className="li-subtitle">
            Connect your LinkedIn and join relevant mining & geoscience groups in one click.
          </div>

          {/* Connect Box */}
          <div className={`li-connect-box ${connected ? 'connected' : ''}`}>
            <div className={`li-connect-label ${connected ? 'connected' : ''}`}>
              🔗 {connected ? 'LinkedIn Connected ✓' : 'Connect Your LinkedIn'}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                className="li-input"
                type="text"
                placeholder="https://linkedin.com/in/yourname"
                value={linkedinUrl}
                onChange={e => setLinkedinUrl(e.target.value)}
                style={{ borderColor: connected ? '#b3d9ee' : '#e0e0e0' }}
              />
              <button className="li-connect-btn" onClick={saveLinkedin}>
                {saving ? 'Saving...' : saved ? '✓ Saved!' : connected ? 'Update' : 'Connect'}
              </button>
            </div>
          </div>

          {/* Groups */}
          {connected ? (
            <>
              {/* Progress */}
              <div className="li-progress-label">
                <span>Groups joined</span>
                <span>{joinedCount} / {GROUPS.length}</span>
              </div>
              <div className="li-progress-track">
                <div
                  className="li-progress-fill"
                  style={{ width: `${(joinedCount / GROUPS.length) * 100}%` }}
                />
              </div>

              {/* Filters */}
              <div className="li-filter-row">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    className={`li-filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Group List */}
              <div>
                {filteredGroups.map(group => {
                  const isJoined = joinedGroups.includes(group.name)
                  return (
                    <div
                      key={group.name}
                      className={`li-group-row ${isJoined ? 'joined' : ''}`}
                    >
                      <div className={`li-group-icon ${isJoined ? 'joined' : 'pending'}`}>
                        {isJoined ? '✓' : '⛏'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className={`li-group-name ${isJoined ? 'joined' : 'pending'}`}>
                          {group.name}
                        </div>
                        <div className="li-group-meta">
                          <span className="li-group-members">👥 {group.members}</span>
                          <span className="li-group-cat">{group.category}</span>
                        </div>
                      </div>
                      <button
                        className={`li-join-btn ${isJoined ? 'joined' : 'pending'}`}
                        onClick={() => handleJoin(group.name, group.url)}
                      >
                        {isJoined ? '✓ Joined' : 'Join →'}
                      </button>
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="li-locked">
              Connect your LinkedIn above to see groups to join
            </div>
          )}
        </div>
      </div>
      
    </>
  )
}