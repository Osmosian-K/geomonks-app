import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function MemberProfile({ member, session, onBack }) {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()
  }, [member])

  const fetchActivities = async () => {
    const { data } = await supabase
      .from('activity_feed')
      .select('*')
      .eq('user_id', member.id)
      .order('posted_at', { ascending: false })
    setActivities(data || [])
    setLoading(false)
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

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getAvatarColor = (name) => {
    const colors = ['#ff6b00', '#0077b5', '#1e7e45', '#7c3aed', '#0891b2', '#be185d']
    if (!name) return colors[0]
    return colors[name.charCodeAt(0) % colors.length]
  }

  const isYou = member.id === session.user.id

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap');
        .mp-root { font-family: 'Inter Tight', sans-serif; }
        .mp-back-btn {
          background: #fff; border: 1px solid #eee; color: #555;
          padding: 8px 16px; border-radius: 8px; font-size: 13px;
          font-weight: 600; font-family: 'Inter Tight', sans-serif;
          cursor: pointer; margin-bottom: 20px; transition: all 0.2s;
          display: inline-flex; align-items: center; gap: 6px;
        }
        .mp-back-btn:hover { border-color: #ccc; color: #111; }
        .mp-profile-card {
          background: #fff; border: 1px solid #eee; border-radius: 16px;
          padding: 28px; margin-bottom: 20px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
          display: flex; align-items: center; gap: 20px;
        }
        .mp-avatar {
          width: 64px; height: 64px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; font-weight: 800; color: #fff; flex-shrink: 0;
        }
        .mp-name {
          font-size: 20px; font-weight: 800; color: #111;
          margin-bottom: 6px; letter-spacing: -0.3px;
        }
        .mp-li-link {
          font-size: 13px; color: #0077b5; text-decoration: none;
          font-weight: 600; display: inline-flex; align-items: center; gap: 6px;
        }
        .mp-li-link:hover { text-decoration: underline; }
        .mp-pts {
          font-size: 13px; font-weight: 700; color: #ff6b00;
          background: #fff7f0; border: 1px solid #ffd4b0;
          padding: 4px 12px; border-radius: 20px;
          display: inline-block; margin-top: 8px;
        }
        .mp-feed-card {
          background: #fff; border: 1px solid #eee; border-radius: 16px;
          padding: 28px; box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .mp-feed-title { font-size: 15px; font-weight: 700; color: #111; margin-bottom: 4px; }
        .mp-feed-subtitle { font-size: 13px; color: #999; margin-bottom: 20px; }
        .mp-activity-item {
          background: #fafafa; border: 1px solid #eee; border-radius: 11px;
          padding: 16px 18px; margin-bottom: 10px; transition: box-shadow 0.2s;
        }
        .mp-activity-item:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .mp-activity-meta { font-size: 12px; color: #bbb; margin-bottom: 10px; font-weight: 500; }
        .mp-activity-url { font-size: 13px; color: #0077b5; word-break: break-all; margin-bottom: 12px; font-weight: 500; }
        .mp-actions { display: flex; gap: 8px; }
        .mp-btn-like {
          display: inline-block; background: #0077b5; color: #fff;
          padding: 7px 14px; border-radius: 7px; font-size: 12px;
          font-weight: 700; text-decoration: none;
          font-family: 'Inter Tight', sans-serif; transition: opacity 0.2s;
        }
        .mp-btn-like:hover { opacity: 0.85; }
        .mp-btn-comment {
          display: inline-block; background: #fff; color: #0077b5;
          padding: 7px 14px; border-radius: 7px; font-size: 12px;
          font-weight: 700; text-decoration: none; border: 1px solid #b3d9ee;
          font-family: 'Inter Tight', sans-serif; transition: all 0.2s;
        }
        .mp-btn-comment:hover { background: #f0f7ff; }
        .mp-empty { text-align: center; padding: 32px; color: #bbb; font-size: 14px; }
      `}</style>

      <div className="mp-root">

        <button className="mp-back-btn" onClick={onBack}>
          ← Back to Members
        </button>

        {/* Profile Card */}
        <div className="mp-profile-card">
          <div className="mp-avatar" style={{ background: getAvatarColor(member.display_name) }}>
            {getInitials(member.display_name)}
          </div>
          <div>
            <div className="mp-name">
              {member.display_name}
              {isYou && (
                <span style={{
                  fontSize: '12px', background: '#ff6b00', color: '#fff',
                  padding: '2px 10px', borderRadius: '20px',
                  marginLeft: '10px', fontWeight: '600'
                }}>
                  You
                </span>
              )}
            </div>

            {member.linkedin_url ? (
              <a href={member.linkedin_url} target="_blank" rel="noreferrer" className="mp-li-link">
                🔗 View LinkedIn Profile
              </a>
            ) : (
              <span style={{ fontSize: '13px', color: '#ccc' }}>No LinkedIn connected</span>
            )}

            <div className="mp-pts">🏆 {member.points} pts</div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="mp-feed-card">
          <div className="mp-feed-title">📢 LinkedIn Activity</div>
          <div className="mp-feed-subtitle">
            Posts shared by {isYou ? 'you' : member.display_name} for the Fura Gems campaign.
          </div>

          {loading ? (
            <div className="mp-empty">Loading activity...</div>
          ) : activities.length === 0 ? (
            <div className="mp-empty">
              No activity yet.{isYou ? ' Share your first post in the Feed tab!' : ''}
            </div>
          ) : (
            activities.map(activity => (
              <div key={activity.id} className="mp-activity-item">
                <div className="mp-activity-meta">
                  🕐 {timeAgo(activity.posted_at)} · 💎 Fura Gems Campaign
                </div>
                <div className="mp-activity-url">
                  🔗 {activity.linkedin_post_url}
                </div>
                {!isYou && (
                  <div className="mp-actions">
                    <a href={activity.linkedin_post_url} target="_blank" rel="noreferrer" className="mp-btn-like">
                      👍 Like
                    </a>
                    <a href={activity.linkedin_post_url} target="_blank" rel="noreferrer" className="mp-btn-comment">
                      💬 Comment
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

      </div>
    </>
  )
}