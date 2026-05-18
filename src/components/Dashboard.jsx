import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import LinkedinGroups from './LinkedinGroups'
import TaskList from './TaskList'
import ActivityFeed from './ActivityFeed'
import MembersDirectory from './MembersDirectory'
import MemberProfile from './MemberProfile'
import AIStudio from './AIStudio'

// ── Dynamic Campaign Tab ──────────────────────────────────────────────────────
function CampaignTab({ session, profile, onPointsUpdate }) {
  const [campaign, setCampaign] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCampaign()
  }, [profile])

  const fetchCampaign = async () => {
    if (!profile?.campaign_id) {
      setLoading(false)
      return
    }
    const { data } = await supabase
      .from('campaigns')
      .select('*')
      .eq('name', profile.campaign_id)
      .single()
    setCampaign(data)
    setLoading(false)
  }

  if (loading) return (
    <div style={{
      textAlign: 'center', padding: '40px',
      color: '#bbb', fontFamily: 'Inter Tight, sans-serif', fontSize: '14px'
    }}>
      Loading campaign...
    </div>
  )

  if (!profile?.campaign_id || !campaign) return (
    <div style={{
      background: '#fff', border: '1px solid #eee', borderRadius: '16px',
      padding: '48px', textAlign: 'center', fontFamily: 'Inter Tight, sans-serif',
      boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
    }}>
      <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div>
      <div style={{ fontSize: '16px', fontWeight: '700', color: '#111', marginBottom: '8px' }}>
        No Campaign Assigned Yet
      </div>
      <div style={{ fontSize: '14px', color: '#999' }}>
        The admin will assign you to a campaign soon. Check back shortly!
      </div>
    </div>
  )

  return (
    <div style={{
      background: '#fff', border: '1px solid #eee', borderRadius: '16px',
      padding: '28px', fontFamily: 'Inter Tight, sans-serif',
      boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
    }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        background: '#fff7f0', border: '1px solid #ffd4b0',
        color: '#ff6b00', fontSize: '11px', fontWeight: '700',
        padding: '4px 12px', borderRadius: '20px',
        letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '16px'
      }}>
        <span style={{
          width: '6px', height: '6px', background: '#ff6b00',
          borderRadius: '50%', display: 'inline-block'
        }} />
        Active Campaign
      </div>

      <div style={{
        fontSize: '22px', fontWeight: '800', color: '#111',
        marginBottom: '8px', letterSpacing: '-0.3px'
      }}>
        💎 {campaign.client_name || campaign.name}
      </div>

      <p style={{ color: '#777', fontSize: '14px', lineHeight: '1.7', marginBottom: '20px' }}>
        {campaign.description}
      </p>

      {campaign.website && (
        <a
          href={campaign.website}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: '#0077b5', fontSize: '13px', fontWeight: '600',
            textDecoration: 'none', marginBottom: '20px'
          }}
        >
          🔗 Visit {campaign.client_name} Website
        </a>
      )}

      <div style={{ height: '1px', background: '#f0f0f0', margin: '20px 0' }} />

      <div style={{
        fontSize: '12px', fontWeight: '700', color: '#aaa',
        textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '16px'
      }}>
        📋 Your Tasks
      </div>

      <TaskList
        session={session}
        campaignName={campaign.name}
        onPointsUpdate={onPointsUpdate}
      />
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard({ session, profile }) {
  const [points, setPoints] = useState(0)
  const [activeTab, setActiveTab] = useState('home')
  const [viewingMember, setViewingMember] = useState(null)

  useEffect(() => {
    if (profile) setPoints(profile.points || 0)
  }, [profile])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const handleViewProfile = (member) => {
    setViewingMember(member)
    setActiveTab('members')
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .dash-root {
          min-height: 100vh;
          background: #f0f2f5;
          font-family: 'Inter Tight', sans-serif;
          color: #111111;
        }

        .dash-nav {
          background: #ffffff;
          border-bottom: 1px solid #e8e8e8;
          padding: 0 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 64px;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        }

        .dash-nav-logo { display: flex; align-items: center; gap: 10px; }

        .dash-nav-logo-icon {
          width: 34px; height: 34px;
          background: linear-gradient(135deg, #ff6b00, #ff9500);
          border-radius: 9px; display: flex; align-items: center;
          justify-content: center; font-size: 18px;
          box-shadow: 0 2px 8px rgba(255,107,0,0.25);
        }

        .dash-nav-logo-text {
          font-size: 20px; font-weight: 800; color: #111; letter-spacing: -0.5px;
        }

        .dash-nav-logo-text span { color: #ff6b00; }

        .dash-nav-right { display: flex; align-items: center; gap: 12px; }

        .dash-user-name { font-size: 13px; font-weight: 600; color: #555; }

        .dash-points-badge {
          background: #fff7f0; border: 1px solid #ffd4b0;
          color: #ff6b00; font-weight: 700; font-size: 13px;
          padding: 6px 14px; border-radius: 20px;
          font-family: 'Inter Tight', sans-serif;
        }

        .dash-logout-btn {
          background: transparent; border: 1px solid #e0e0e0;
          color: #888; padding: 7px 16px; border-radius: 8px;
          cursor: pointer; font-size: 13px;
          font-family: 'Inter Tight', sans-serif;
          font-weight: 500; transition: all 0.2s;
        }

        .dash-logout-btn:hover { border-color: #ccc; color: #555; background: #f9f9f9; }

        .dash-tabs {
          background: #ffffff; border-bottom: 1px solid #e8e8e8;
          padding: 0 32px; display: flex; gap: 4px; overflow-x: auto;
        }

        .dash-tab {
          padding: 15px 20px; font-size: 13px; font-weight: 600;
          font-family: 'Inter Tight', sans-serif; color: #aaa;
          cursor: pointer; border: none; background: transparent;
          border-bottom: 2px solid transparent; transition: all 0.2s;
          letter-spacing: 0.2px; white-space: nowrap;
        }

        .dash-tab:hover { color: #555; }
        .dash-tab.active { color: #ff6b00; border-bottom: 2px solid #ff6b00; }

        .dash-body { max-width: 880px; margin: 0 auto; padding: 32px 16px; }

        .dash-banner {
          border-radius: 16px; padding: 32px; margin-bottom: 24px;
          background: linear-gradient(135deg, #ffffff 0%, #fff1dd 100%);
          position: relative; overflow: hidden; border: 1px solid #ffe0b2;
        }

        .dash-banner h2 {
          font-size: 28px; font-weight: 800; color: #111;
          margin-bottom: 8px; letter-spacing: -0.5px;
        }

        .dash-banner h2 span { color: #ff6b00; }
        .dash-banner p { color: #777; font-size: 14px; font-weight: 400; }

        .dash-banner-stats { display: flex; gap: 32px; margin-top: 24px; }

        .dash-stat { display: flex; flex-direction: column; gap: 4px; }

        .dash-stat-value { font-size: 26px; font-weight: 800; color: #ff6b00; }

        .dash-stat-label {
          font-size: 11px; color: #aaa; font-weight: 600;
          text-transform: uppercase; letter-spacing: 0.6px;
        }

        .dash-stat-divider { width: 1px; background: #eee; align-self: stretch; }

        .dash-card {
          background: #ffffff; border: 1px solid #eeeeee;
          border-radius: 16px; padding: 28px; margin-bottom: 24px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }

        .dash-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }

        .dash-card-title { font-size: 16px; font-weight: 700; color: #111; letter-spacing: -0.2px; }

        .dash-card-subtitle { font-size: 13px; color: #999; margin-bottom: 20px; font-weight: 400; }

        .dash-orange-dot {
          width: 8px; height: 8px; background: #ff6b00;
          border-radius: 50%; flex-shrink: 0;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        .dash-quick-btn {
          background: #f7f7f7; border: 1px solid #ebebeb;
          color: #333; padding: 11px 20px; border-radius: 10px;
          cursor: pointer; font-size: 13px;
          font-family: 'Inter Tight', sans-serif;
          font-weight: 600; transition: all 0.2s;
        }

        .dash-quick-btn:hover { border-color: #ff6b00; color: #ff6b00; background: #fff7f0; }
      `}</style>

      <div className="dash-root">

        {/* Nav */}
        <nav className="dash-nav">
          <div className="dash-nav-logo">
            <img src="/geomonks.svg" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            <div className="dash-nav-logo-text">Geo<span>Monks</span></div>
          </div>
          <div className="dash-nav-right">
            {profile?.display_name && (
              <span className="dash-user-name">👤 {profile.display_name}</span>
            )}
            <div className="dash-points-badge">🏆 {points} pts</div>
            <button className="dash-logout-btn" onClick={handleLogout}>Log Out</button>
          </div>
        </nav>

        {/* Tabs */}
        <div className="dash-tabs">
          {[
            { id: 'home',     label: '🏠 Home' },
            { id: 'linkedin', label: '💼 LinkedIn' },
            { id: 'campaign', label: '💎 Campaign' },
            { id: 'feed',     label: '🌐 Feed' },
            { id: 'members',  label: '👥 Members' },
            { id: 'ai',       label: '✨ AI Studio' },
          ].map(tab => (
            <button
              key={tab.id}
              className={`dash-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.id); setViewingMember(null) }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="dash-body">

          {/* HOME TAB */}
          {activeTab === 'home' && (
            <>
              <div className="dash-banner">
                <h2>Welcome back, <span>{profile?.display_name || 'Geo Monk'}</span> 👋</h2>
                <p>Complete tasks, earn points, and help grow the geoscience industry together.</p>
                <div className="dash-banner-stats">
                  <div className="dash-stat">
                    <div className="dash-stat-value">{points}</div>
                    <div className="dash-stat-label">Points Earned</div>
                  </div>
                  <div className="dash-stat-divider" />
                  <div className="dash-stat">
                    <div className="dash-stat-value">{profile?.campaign_id ? '1' : '0'}</div>
                    <div className="dash-stat-label">Active Campaign</div>
                  </div>
                  <div className="dash-stat-divider" />
                  <div className="dash-stat">
                    <div className="dash-stat-value">{Array.isArray(profile?.joined_groups) ? profile.joined_groups.length : 0}</div>
                    <div className="dash-stat-label">Groups Joined</div>
                  </div>
                </div>
              </div>

              <div className="dash-card">
                <div className="dash-card-header">
                  <div className="dash-orange-dot" />
                  <div className="dash-card-title">Quick Actions</div>
                </div>
                <p className="dash-card-subtitle">Jump into where you left off</p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {[
                    { label: '💼 Join LinkedIn Groups', tab: 'linkedin' },
                    { label: '📋 Complete Tasks',       tab: 'campaign' },
                    { label: '🌐 Community Feed',       tab: 'feed' },
                    { label: '👥 View Members',         tab: 'members' },
                    { label: '✨ AI Studio',            tab: 'ai' },
                  ].map(action => (
                    <button
                      key={action.tab}
                      className="dash-quick-btn"
                      onClick={() => { setActiveTab(action.tab); setViewingMember(null) }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* LINKEDIN TAB */}
          {activeTab === 'linkedin' && (
            <LinkedinGroups session={session} />
          )}

          {/* CAMPAIGN TAB */}
          {activeTab === 'campaign' && (
            <CampaignTab
              session={session}
              profile={profile}
              onPointsUpdate={setPoints}
            />
          )}

          {/* FEED TAB */}
          {activeTab === 'feed' && (
            <ActivityFeed session={session} />
          )}

          {/* MEMBERS TAB */}
          {activeTab === 'members' && (
            viewingMember ? (
              <MemberProfile
                member={viewingMember}
                session={session}
                onBack={() => setViewingMember(null)}
              />
            ) : (
              <MembersDirectory
                session={session}
                onViewProfile={handleViewProfile}
              />
            )
          )}

          {/* AI STUDIO TAB */}
          {activeTab === 'ai' && (
            <AIStudio session={session} profile={profile} />
          )}

        </div>
      </div>
    </>
  )
}