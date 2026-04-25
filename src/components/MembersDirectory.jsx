import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function MembersDirectory({ session, onViewProfile }) {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, display_name, linkedin_url, points')
      .not('display_name', 'is', null)
      .neq('display_name', '')
      .order('points', { ascending: false })

    setMembers(data || [])
    setLoading(false)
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

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap');

        .dir-root { font-family: 'Inter Tight', sans-serif; }

        .dir-card {
          background: #fff;
          border: 1px solid #eee;
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }

        .dir-title {
          font-size: 16px;
          font-weight: 700;
          color: #111;
          margin-bottom: 4px;
        }

        .dir-subtitle {
          font-size: 13px;
          color: #999;
          margin-bottom: 24px;
        }

        .dir-campaign-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #fff7f0;
          border: 1px solid #ffd4b0;
          color: #ff6b00;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 20px;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          margin-bottom: 20px;
        }

        .dir-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 14px;
        }

        .dir-member-card {
          background: #fafafa;
          border: 1px solid #eee;
          border-radius: 12px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .dir-member-card:hover {
          border-color: #ff6b00;
          box-shadow: 0 4px 16px rgba(255,107,0,0.1);
          transform: translateY(-2px);
        }

        .dir-member-card.is-you {
          border-color: #ffd4b0;
          background: #fff7f0;
        }

        .dir-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 800;
          color: #fff;
          margin-bottom: 12px;
        }

        .dir-member-name {
          font-size: 15px;
          font-weight: 700;
          color: #111;
          margin-bottom: 4px;
        }

        .dir-member-li {
          font-size: 12px;
          color: #0077b5;
          margin-bottom: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .dir-member-pts {
          font-size: 12px;
          font-weight: 700;
          color: #ff6b00;
          background: #fff7f0;
          border: 1px solid #ffd4b0;
          padding: 3px 10px;
          border-radius: 20px;
          display: inline-block;
        }

        .dir-you-tag {
          font-size: 11px;
          background: #ff6b00;
          color: #fff;
          padding: 2px 8px;
          border-radius: 20px;
          margin-left: 6px;
          font-weight: 600;
        }

        .dir-view-btn {
          display: block;
          width: 100%;
          margin-top: 12px;
          padding: 8px;
          border-radius: 8px;
          border: 1px solid #eee;
          background: #fff;
          color: #555;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          text-align: center;
        }

        .dir-view-btn:hover {
          border-color: #ff6b00;
          color: #ff6b00;
        }

        .dir-empty {
          text-align: center;
          padding: 40px;
          color: #bbb;
          font-size: 14px;
        }
      `}</style>

      <div className="dir-root">
        <div className="dir-card">
          <div className="dir-title">👥 Community Members</div>
          <div className="dir-subtitle">
            All Geo Monks currently working on this campaign.
          </div>
          <div className="dir-campaign-tag">
            <span style={{ width: 6, height: 6, background: '#ff6b00', borderRadius: '50%', display: 'inline-block' }} />
            💎 Fura Gems Campaign
          </div>

          {loading ? (
            <div className="dir-empty">Loading members...</div>
          ) : members.length === 0 ? (
            <div className="dir-empty">No members yet.</div>
          ) : (
            <div className="dir-grid">
              {members.map(member => {
                const isYou = member.id === session.user.id
                const color = getAvatarColor(member.display_name)
                return (
                  <div
                    key={member.id}
                    className={`dir-member-card ${isYou ? 'is-you' : ''}`}
                    onClick={() => onViewProfile(member)}
                  >
                    <div
                      className="dir-avatar"
                      style={{ background: color }}
                    >
                      {getInitials(member.display_name)}
                    </div>
                    <div className="dir-member-name">
                      {member.display_name}
                      {isYou && <span className="dir-you-tag">You</span>}
                    </div>
                    {member.linkedin_url ? (
                      <div className="dir-member-li">
                        🔗 {member.linkedin_url.replace('https://linkedin.com/in/', '').replace('https://www.linkedin.com/in/', '').replace('/', '')}
                      </div>
                    ) : (
                      <div style={{ fontSize: '12px', color: '#ccc', marginBottom: '12px' }}>
                        No LinkedIn connected
                      </div>
                    )}
                    <div className="dir-member-pts">🏆 {member.points} pts</div>
                    <button className="dir-view-btn">View Profile →</button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}