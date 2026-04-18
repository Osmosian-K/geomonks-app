import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function ActivityFeed({ session }) {
  const [activities, setActivities] = useState([])
  const [postUrl, setPostUrl] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()
  }, [])

  const fetchActivities = async () => {
    const { data } = await supabase
      .from('activity_feed')
      .select(`
        *,
        profiles (linkedin_url)
      `)
      .order('posted_at', { ascending: false })

    setActivities(data || [])
    setLoading(false)
  }

  const submitActivity = async () => {
    if (!postUrl.trim() || !description.trim()) return
    setSubmitting(true)

    await supabase.from('activity_feed').insert({
      user_id: session.user.id,
      linkedin_post_url: postUrl,
      description: description
    })

    setPostUrl('')
    setDescription('')
    await fetchActivities()
    setSubmitting(false)
  }

  const timeAgo = (timestamp) => {
    const diff = Date.now() - new Date(timestamp)
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <div style={{
      background: '#1a1d27', borderRadius: '12px',
      padding: '24px', border: '1px solid #2e3140'
    }}>
      <h3 style={{ margin: '0 0 6px 0', color: '#7c6af7' }}>🌐 Community Activity Feed</h3>
      <p style={{ color: '#888', fontSize: '13px', marginBottom: '24px' }}>
        Share your LinkedIn posts or comments here so your fellow monks can engage with them.
      </p>

      {/* Submit a post */}
      <div style={{
        background: '#0f1117', borderRadius: '10px',
        padding: '20px', marginBottom: '24px', border: '1px solid #2e3140'
      }}>
        <p style={{ color: '#aaa', fontSize: '13px', marginBottom: '12px', fontWeight: 'bold' }}>
          📤 Share a LinkedIn activity
        </p>
        <input
          type="text"
          placeholder="Paste your LinkedIn post or comment URL"
          value={postUrl}
          onChange={e => setPostUrl(e.target.value)}
          style={inputStyle}
        />
        <textarea
          placeholder="Describe what you posted or commented so others know how to engage..."
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={3}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
        <button
          onClick={submitActivity}
          disabled={submitting || !postUrl.trim() || !description.trim()}
          style={{
            background: submitting ? '#444' : '#7c6af7',
            border: 'none', color: '#fff', padding: '10px 24px',
            borderRadius: '8px', fontWeight: 'bold',
            cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '14px'
          }}
        >
          {submitting ? 'Sharing...' : 'Share with Community'}
        </button>
      </div>

      {/* Feed */}
      {loading ? (
        <p style={{ color: '#888', textAlign: 'center' }}>Loading feed...</p>
      ) : activities.length === 0 ? (
        <p style={{ color: '#888', textAlign: 'center', fontSize: '14px' }}>
          No activity yet. Be the first to share! 🚀
        </p>
      ) : (
        activities.map(activity => {
          const isOwn = activity.user_id === session.user.id
          return (
            <div key={activity.id} style={{
              background: '#0f1117', borderRadius: '10px', padding: '18px',
              marginBottom: '12px', border: `1px solid ${isOwn ? '#3d2fa0' : '#2e3140'}`
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    background: isOwn ? '#3d2fa0' : '#2e3140',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px'
                  }}>
                    ⛏
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', color: isOwn ? '#a89cf7' : '#aaa', fontWeight: 'bold' }}>
                      {isOwn ? 'You' : 'Fellow Monk'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#555' }}>
                      {timeAgo(activity.posted_at)}
                    </div>
                  </div>
                </div>
                {isOwn && (
                  <span style={{
                    fontSize: '11px', background: '#2a1f6e', color: '#a89cf7',
                    padding: '4px 10px', borderRadius: '20px'
                  }}>
                    Your post
                  </span>
                )}
              </div>

              <p style={{ color: '#ccc', fontSize: '14px', lineHeight: '1.6', margin: '0 0 12px 0' }}>
                {activity.description}
              </p>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                
                  href={activity.linkedin_post_url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-block', background: '#0077b5',
                    color: '#fff', padding: '8px 16px', borderRadius: '8px',
                    fontSize: '13px', textDecoration: 'none', fontWeight: 'bold'
                  }}
                <a>
                  👍 Like on LinkedIn
                </a>

                  href={activity.linkedin_post_url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-block', background: '#1a1d27',
                    color: '#7c6af7', padding: '8px 16px', borderRadius: '8px',
                    fontSize: '13px', textDecoration: 'none', fontWeight: 'bold',
                    border: '1px solid #3d2fa0'
                  }}
                <a>
                  💬 Comment on LinkedIn
                </a>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '12px', marginBottom: '12px',
  borderRadius: '8px', border: '1px solid #2e3140',
  background: '#1a1d27', color: '#fff', fontSize: '14px',
  boxSizing: 'border-box', fontFamily: 'sans-serif'
}