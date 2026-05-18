import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function AdminDashboard({ admin, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [monks, setMonks] = useState([])
  const [campaigns, setCampaigns] = useState([])
  const [tasks, setTasks] = useState([])
  const [activities, setActivities] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [pendingCount, setPendingCount] = useState(0)

  const [newCampaign, setNewCampaign] = useState({ name: '', client_name: '', description: '', website: '' })
  const [savingCampaign, setSavingCampaign] = useState(false)
  const [campaignSaved, setCampaignSaved] = useState(false)

  const [newTask, setNewTask] = useState({ title: '', description: '', points_reward: 10, campaign_name: '' })
  const [savingTask, setSavingTask] = useState(false)
  const [taskSaved, setTaskSaved] = useState(false)

  const [generatingIdeas, setGeneratingIdeas] = useState({})
  const [campaignIdeas, setCampaignIdeas] = useState({})

  const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const [monksRes, campaignsRes, tasksRes, activitiesRes, notifsRes] = await Promise.all([
      supabase.from('profiles').select('*').order('joined_at', { ascending: false }),
      supabase.from('campaigns').select('*').order('created_at', { ascending: false }),
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('activity_feed').select('*, profiles(display_name, linkedin_url)').order('posted_at', { ascending: false }),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(30),
    ])
    const monkData = monksRes.data || []
    setMonks(monkData)
    setCampaigns(campaignsRes.data || [])
    setTasks(tasksRes.data || [])
    setActivities(activitiesRes.data || [])
    setNotifications(notifsRes.data || [])
    setPendingCount(monkData.filter(m => m.approval_status === 'pending').length)
    setLoading(false)
  }

  const approveMonk = async (monkId) => {
    await supabase.from('profiles').update({ approval_status: 'approved' }).eq('id', monkId)
    await supabase.from('notifications').insert({
      type: 'approved',
      message: 'A Geo Monk has been approved and can now access the platform.',
      user_id: monkId
    })
    fetchAll()
  }

  const rejectMonk = async (monkId) => {
    await supabase.from('profiles').update({ approval_status: 'rejected' }).eq('id', monkId)
    fetchAll()
  }

  const assignCampaign = async (monkId, campaignName) => {
    await supabase.from('profiles').update({ campaign_id: campaignName }).eq('id', monkId)
    fetchAll()
  }

  const createCampaign = async () => {
    if (!newCampaign.name.trim()) return
    setSavingCampaign(true)
    await supabase.from('campaigns').insert(newCampaign)
    setNewCampaign({ name: '', client_name: '', description: '', website: '' })
    setSavingCampaign(false)
    setCampaignSaved(true)
    setTimeout(() => setCampaignSaved(false), 2000)
    fetchAll()
  }

  const createTask = async () => {
    if (!newTask.title.trim()) return
    setSavingTask(true)
    await supabase.from('tasks').insert(newTask)
    setNewTask({ title: '', description: '', points_reward: 10, campaign_name: '' })
    setSavingTask(false)
    setTaskSaved(true)
    setTimeout(() => setTaskSaved(false), 2000)
    fetchAll()
  }

  const deleteTask = async (taskId) => {
    await supabase.from('tasks').delete().eq('id', taskId)
    fetchAll()
  }

  const generateCampaignIdeas = async (campaign) => {
    setGeneratingIdeas(prev => ({ ...prev, [campaign.id]: true }))

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_KEY}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          max_tokens: 800,
          temperature: 0.7,
          messages: [
            {
              role: 'system',
              content: 'You are an expert community marketing strategist specializing in LinkedIn organic growth for mining and geoscience companies.'
            },
            {
              role: 'user',
              content: `Generate a detailed campaign strategy for this client:

Company: ${campaign.client_name}
Campaign: ${campaign.name}
Description: ${campaign.description}
Website: ${campaign.website}

Provide exactly this structure with these headers:

TASK IDEAS (5 specific tasks for community members to complete)
CONTENT STRATEGY (3 LinkedIn content angles that will perform well)
ENGAGEMENT TACTICS (3 specific tactics to boost organic reach)
TARGET AUDIENCE (3 specific LinkedIn audience segments to focus on)

Be specific, actionable and focused on LinkedIn organic growth. No generic advice.`
            }
          ]
        })
      })
      const data = await response.json()
      const ideas = data.choices?.[0]?.message?.content || 'Could not generate ideas.'
      setCampaignIdeas(prev => ({ ...prev, [campaign.id]: ideas }))
    } catch (err) {
      setCampaignIdeas(prev => ({ ...prev, [campaign.id]: 'Failed to generate. Please check your API key.' }))
    }

    setGeneratingIdeas(prev => ({ ...prev, [campaign.id]: false }))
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

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date'
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  const truncateUrl = (url, maxLen = 60) => {
    if (!url) return ''
    try {
      const u = new URL(url)
      const path = u.pathname
      const short = u.hostname + (path.length > 30 ? path.slice(0, 30) + '...' : path)
      return short
    } catch {
      return url.length > maxLen ? url.slice(0, maxLen) + '...' : url
    }
  }

  const totalPoints = monks.reduce((sum, m) => sum + (m.points || 0), 0)
  const approvedMonks = monks.filter(m => m.approval_status === 'approved')

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .adm-root {
          min-height: 100vh;
          background: #0a0a08;
          font-family: 'Space Grotesk', sans-serif;
          color: #fff;
        }

        .adm-nav {
          background: #0f0f0d;
          border-bottom: 1px solid #1e1e1a;
          padding: 0 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 60px;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .adm-nav-left { display: flex; align-items: center; gap: 12px; }

        .adm-nav-logo {
          font-family: 'Space Mono', monospace;
          font-size: 16px; font-weight: 700;
          color: #fff; letter-spacing: 0.5px;
        }

        .adm-nav-logo span { color: #ff6b00; }

        .adm-nav-badge {
          background: rgba(255,107,0,0.1);
          border: 1px solid rgba(255,107,0,0.2);
          color: #ff6b00; font-size: 10px; font-weight: 700;
          padding: 3px 10px; border-radius: 20px;
          font-family: 'Space Mono', monospace;
          letter-spacing: 1px; text-transform: uppercase;
        }

        .adm-nav-right { display: flex; align-items: center; gap: 16px; }
        .adm-nav-admin { font-size: 13px; color: #555; font-weight: 500; }
        .adm-nav-admin span { color: #ff6b00; font-weight: 700; }

        .adm-logout {
          background: transparent; border: 1px solid #222;
          color: #555; padding: 6px 14px; border-radius: 3px;
          font-size: 12px; font-family: 'Space Grotesk', sans-serif;
          cursor: pointer; transition: all 0.15s;
        }

        .adm-logout:hover { border-color: #ff6b00; color: #ff6b00; }

        .adm-tabs {
          background: #0f0f0d;
          border-bottom: 1px solid #1e1e1a;
          padding: 0 32px;
          display: flex; gap: 4px; overflow-x: auto;
        }

        .adm-tab {
          padding: 14px 20px; font-size: 11px; font-weight: 600;
          font-family: 'Space Grotesk', sans-serif; color: #444;
          cursor: pointer; border: none; background: transparent;
          border-bottom: 2px solid transparent; transition: all 0.15s;
          white-space: nowrap; letter-spacing: 0.5px; text-transform: uppercase;
          display: flex; align-items: center; gap: 6px;
        }

        .adm-tab:hover { color: #888; }
        .adm-tab.active { color: #ff6b00; border-bottom-color: #ff6b00; }

        .adm-tab-badge {
          background: #ff6b00; color: #fff;
          font-size: 10px; font-weight: 700;
          padding: 1px 6px; border-radius: 10px;
          font-family: 'Space Mono', monospace;
        }

        .adm-body { max-width: 1100px; margin: 0 auto; padding: 32px 16px; }

        .adm-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px; margin-bottom: 28px;
        }

        .adm-stat-card {
          background: #0f0f0d;
          border: 1px solid #1e1e1a;
          border-radius: 4px; padding: 20px 24px;
        }

        .adm-stat-label {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #444;
          letter-spacing: 1.5px; text-transform: uppercase;
          margin-bottom: 10px;
        }

        .adm-stat-value {
          font-size: 32px; font-weight: 700;
          color: #ff6b00; letter-spacing: -1px;
          font-family: 'Space Mono', monospace;
        }

        .adm-stat-sub { font-size: 12px; color: #333; margin-top: 4px; }

        .adm-card {
          background: #0f0f0d;
          border: 1px solid #1e1e1a;
          border-radius: 4px; padding: 24px;
          margin-bottom: 20px;
        }

        .adm-card-title {
          font-family: 'Space Mono', monospace;
          font-size: 11px; color: #ff6b00;
          letter-spacing: 2px; text-transform: uppercase;
          margin-bottom: 4px;
        }

        .adm-card-sub { font-size: 13px; color: #444; margin-bottom: 20px; }

        /* ACTIVITY POST CARD */
        .adm-post-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          background: #141412;
          border: 1px solid #1e1e1a;
          border-radius: 6px;
          margin-bottom: 10px;
          transition: border-color 0.15s;
        }

        .adm-post-card:hover { border-color: #2a2a28; }

        .adm-post-avatar {
          width: 38px; height: 38px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; color: #fff; flex-shrink: 0;
        }

        .adm-post-info { flex: 1; min-width: 0; }

        .adm-post-name {
          font-size: 13px; font-weight: 600; color: #ddd; margin-bottom: 3px;
        }

        .adm-post-url {
          font-size: 12px; color: #555;
          white-space: nowrap; overflow: hidden;
          text-overflow: ellipsis; margin-bottom: 3px;
        }

        .adm-post-date {
          font-size: 11px; color: #333;
          font-family: 'Space Mono', monospace;
        }

        .adm-post-open {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 6px 14px; background: #1a1a18;
          border: 1px solid #2a2a28; border-radius: 3px;
          color: #0077b5; font-size: 11px; font-weight: 700;
          text-decoration: none; white-space: nowrap;
          font-family: 'Space Grotesk', sans-serif;
          transition: all 0.15s; flex-shrink: 0;
        }

        .adm-post-open:hover { border-color: #0077b5; background: rgba(0,119,181,0.08); }

        /* MONK ROW */
        .adm-monk-row {
          display: flex; align-items: center; gap: 14px;
          padding: 16px 0; border-bottom: 1px solid #1a1a18;
        }

        .adm-monk-row:last-child { border-bottom: none; }

        .adm-avatar {
          width: 40px; height: 40px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; color: #fff; flex-shrink: 0;
        }

        .adm-monk-name { font-size: 14px; font-weight: 600; color: #ddd; margin-bottom: 4px; }
        .adm-monk-meta { font-size: 12px; color: #444; display: flex; gap: 12px; flex-wrap: wrap; }

        .adm-monk-pts {
          font-family: 'Space Mono', monospace;
          font-size: 13px; color: #ff6b00; font-weight: 700;
          margin-left: auto; margin-right: 12px; white-space: nowrap;
        }

        .adm-status-pill {
          display: inline-flex; align-items: center;
          font-size: 10px; font-weight: 700;
          padding: 2px 8px; border-radius: 20px;
          letter-spacing: 0.5px; margin-left: 8px;
        }

        .adm-status-pill.pending {
          background: rgba(255,149,0,0.12);
          border: 1px solid rgba(255,149,0,0.3);
          color: #ff9500;
        }

        .adm-status-pill.approved {
          background: rgba(30,126,69,0.1);
          border: 1px solid rgba(30,126,69,0.25);
          color: #1e7e45;
        }

        .adm-status-pill.rejected {
          background: rgba(220,0,0,0.08);
          border: 1px solid rgba(220,0,0,0.2);
          color: #cc0000;
        }

        .adm-approve-btn {
          padding: 7px 14px; background: #1e7e45;
          border: none; color: #fff; border-radius: 3px;
          font-size: 12px; font-weight: 700;
          font-family: 'Space Grotesk', sans-serif;
          cursor: pointer; transition: opacity 0.15s; white-space: nowrap;
        }

        .adm-approve-btn:hover { opacity: 0.85; }

        .adm-reject-btn {
          padding: 7px 14px; background: transparent;
          border: 1px solid #cc0000; color: #cc0000;
          border-radius: 3px; font-size: 12px; font-weight: 700;
          font-family: 'Space Grotesk', sans-serif;
          cursor: pointer; transition: all 0.15s; white-space: nowrap;
        }

        .adm-reject-btn:hover { background: rgba(220,0,0,0.08); }

        .adm-campaign-select {
          padding: 7px 12px; background: #1a1a18;
          border: 1px solid #2a2a28; border-radius: 3px;
          color: #888; font-size: 12px;
          font-family: 'Space Grotesk', sans-serif;
          outline: none; cursor: pointer;
          transition: border-color 0.15s; min-width: 160px;
        }

        .adm-campaign-select:focus { border-color: #ff6b00; }

        /* CAMPAIGN CARD */
        .adm-campaign-card {
          background: #141412;
          border: 1px solid #1e1e1a;
          border-radius: 6px;
          padding: 20px;
          margin-bottom: 14px;
        }

        .adm-campaign-card-top {
          display: flex; align-items: center;
          gap: 14px; margin-bottom: 12px;
        }

        .adm-campaign-icon {
          width: 40px; height: 40px; background: #1a1a18;
          border: 1px solid #2a2a28; border-radius: 4px;
          display: flex; align-items: center;
          justify-content: center; font-size: 18px; flex-shrink: 0;
        }

        .adm-campaign-name { font-size: 15px; font-weight: 700; color: #ddd; margin-bottom: 3px; }
        .adm-campaign-client { font-size: 12px; color: #444; }

        .adm-campaign-status {
          font-size: 10px; font-weight: 700;
          padding: 3px 10px; border-radius: 20px;
          font-family: 'Space Mono', monospace;
          letter-spacing: 0.5px; text-transform: uppercase;
          margin-left: auto;
          background: rgba(30,126,69,0.15);
          border: 1px solid rgba(30,126,69,0.3);
          color: #1e7e45;
        }

        .adm-campaign-desc {
          font-size: 13px; color: #555; line-height: 1.6;
          margin-bottom: 14px;
        }

        .adm-ai-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 8px 18px; background: linear-gradient(135deg, #2a1f6e, #4a3aad);
          border: 1px solid #3d2fa0; color: #a89cf7;
          border-radius: 3px; font-size: 12px; font-weight: 700;
          font-family: 'Space Grotesk', sans-serif;
          cursor: pointer; transition: all 0.15s;
        }

        .adm-ai-btn:hover { background: linear-gradient(135deg, #3d2fa0, #5a4abf); color: #fff; }
        .adm-ai-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .adm-ai-spinner {
          width: 12px; height: 12px;
          border: 2px solid rgba(168,156,247,0.3);
          border-top-color: #a89cf7;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* AI IDEAS BOX */
        .adm-ideas-box {
          margin-top: 14px;
          background: #0a0a14;
          border: 1px solid #2a1f6e;
          border-radius: 4px;
          overflow: hidden;
        }

        .adm-ideas-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 16px;
          background: rgba(74,58,173,0.1);
          border-bottom: 1px solid #2a1f6e;
        }

        .adm-ideas-label {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #a89cf7;
          letter-spacing: 1.5px; text-transform: uppercase;
        }

        .adm-ideas-copy {
          background: transparent; border: 1px solid #3d2fa0;
          color: #a89cf7; padding: 4px 10px; border-radius: 3px;
          font-size: 10px; font-weight: 700; cursor: pointer;
          font-family: 'Space Grotesk', sans-serif; transition: all 0.15s;
        }

        .adm-ideas-copy:hover { background: rgba(74,58,173,0.2); }

        .adm-ideas-content {
          padding: 16px;
          font-size: 13px; color: #888;
          line-height: 1.8; white-space: pre-wrap;
          font-family: 'Space Mono', monospace;
        }

        /* FORM */
        .adm-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px; margin-bottom: 16px;
        }

        .adm-field { display: flex; flex-direction: column; gap: 6px; }
        .adm-field.full { grid-column: 1 / -1; }

        .adm-field-label {
          font-family: 'Space Mono', monospace;
          font-size: 10px; color: #555;
          letter-spacing: 1px; text-transform: uppercase;
        }

        .adm-field-input {
          padding: 10px 14px; background: #1a1a18;
          border: 1px solid #2a2a28; border-radius: 3px;
          color: #ddd; font-size: 13px;
          font-family: 'Space Grotesk', sans-serif;
          outline: none; transition: border-color 0.15s;
        }

        .adm-field-input:focus { border-color: #ff6b00; }
        .adm-field-input::placeholder { color: #333; }

        .adm-field-textarea {
          padding: 10px 14px; background: #1a1a18;
          border: 1px solid #2a2a28; border-radius: 3px;
          color: #ddd; font-size: 13px;
          font-family: 'Space Grotesk', sans-serif;
          outline: none; resize: vertical; min-height: 80px;
          transition: border-color 0.15s;
        }

        .adm-field-textarea:focus { border-color: #ff6b00; }
        .adm-field-textarea::placeholder { color: #333; }

        .adm-save-btn {
          padding: 11px 24px; background: #ff6b00;
          border: none; color: #fff; font-size: 12px; font-weight: 700;
          font-family: 'Space Grotesk', sans-serif;
          letter-spacing: 0.5px; text-transform: uppercase;
          cursor: pointer; border-radius: 3px; transition: all 0.15s;
        }

        .adm-save-btn:hover { background: #e55a00; }
        .adm-save-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .adm-save-btn.saved { background: #1e7e45; }

        .adm-task-row {
          display: flex; align-items: center; gap: 14px;
          padding: 12px 0; border-bottom: 1px solid #1a1a18;
        }

        .adm-task-row:last-child { border-bottom: none; }

        .adm-task-pts {
          font-family: 'Space Mono', monospace;
          font-size: 12px; color: #ff6b00; font-weight: 700;
          white-space: nowrap; min-width: 55px;
        }

        .adm-task-name { font-size: 13px; color: #ccc; flex: 1; font-weight: 500; }

        .adm-task-campaign {
          font-size: 11px; color: #444; background: #1a1a18;
          padding: 3px 8px; border-radius: 3px; white-space: nowrap;
        }

        .adm-delete-btn {
          background: transparent; border: 1px solid #2a2a28;
          color: #444; padding: 5px 10px; border-radius: 3px;
          font-size: 11px; cursor: pointer; transition: all 0.15s;
          font-family: 'Space Grotesk', sans-serif;
        }

        .adm-delete-btn:hover { border-color: #cc0000; color: #cc0000; }

        .adm-notif-row {
          display: flex; align-items: flex-start; gap: 12px;
          padding: 12px 0; border-bottom: 1px solid #1a1a18;
        }

        .adm-notif-row:last-child { border-bottom: none; }

        .adm-notif-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #ff6b00; flex-shrink: 0; margin-top: 5px;
        }

        .adm-notif-msg { font-size: 13px; color: #888; flex: 1; line-height: 1.5; }
        .adm-notif-time {
          font-size: 11px; color: #333;
          font-family: 'Space Mono', monospace; white-space: nowrap;
        }

        .adm-li-link { font-size: 12px; color: #0077b5; text-decoration: none; }
        .adm-li-link:hover { text-decoration: underline; }

        .adm-empty {
          text-align: center; padding: 32px;
          color: #333; font-size: 13px;
          font-family: 'Space Mono', monospace;
        }

        .adm-pending-banner {
          background: rgba(255,149,0,0.08);
          border: 1px solid rgba(255,149,0,0.2);
          border-radius: 4px; padding: 14px 20px;
          margin-bottom: 20px;
          display: flex; align-items: center; gap: 12px;
          font-size: 13px; color: #ff9500;
        }

        .adm-pending-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #ff9500; flex-shrink: 0;
          animation: blink 1.5s infinite;
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>

      <div className="adm-root">

        {/* Nav */}
        <nav className="adm-nav">
          <div className="adm-nav-left">
            <div className="adm-nav-logo">GEO<span>MONKS</span></div>
            <div className="adm-nav-badge">L3 Admin</div>
          </div>
          <div className="adm-nav-right">
            <div className="adm-nav-admin">
              Logged in as <span>{admin.display_name}</span>
            </div>
            <button className="adm-logout" onClick={onLogout}>Log Out</button>
          </div>
        </nav>

        {/* Tabs */}
        <div className="adm-tabs">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'monks', label: 'Geo Monks', badge: pendingCount > 0 ? pendingCount : null },
            { id: 'campaigns', label: 'Campaigns' },
            { id: 'tasks', label: 'Tasks' },
            { id: 'activity', label: 'LinkedIn Activity' },
            { id: 'notifications', label: 'Notifications' },
          ].map(tab => (
            <button
              key={tab.id}
              className={`adm-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.badge && <span className="adm-tab-badge">{tab.badge}</span>}
            </button>
          ))}
        </div>

        <div className="adm-body">
          {loading ? (
            <div className="adm-empty">Loading data...</div>
          ) : (
            <>

              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <>
                  {pendingCount > 0 && (
                    <div className="adm-pending-banner">
                      <div className="adm-pending-dot" />
                      <strong>{pendingCount} monk{pendingCount > 1 ? 's' : ''} waiting for approval.</strong>
                      &nbsp;Go to the Geo Monks tab to review.
                    </div>
                  )}

                  <div className="adm-stats">
                    <div className="adm-stat-card">
                      <div className="adm-stat-label">Active Monks</div>
                      <div className="adm-stat-value">{approvedMonks.length}</div>
                      <div className="adm-stat-sub">Approved members</div>
                    </div>
                    <div className="adm-stat-card">
                      <div className="adm-stat-label">Campaigns</div>
                      <div className="adm-stat-value">{campaigns.length}</div>
                      <div className="adm-stat-sub">Running campaigns</div>
                    </div>
                    <div className="adm-stat-card">
                      <div className="adm-stat-label">LI Posts</div>
                      <div className="adm-stat-value">{activities.length}</div>
                      <div className="adm-stat-sub">Shared by monks</div>
                    </div>
                    <div className="adm-stat-card">
                      <div className="adm-stat-label">Total Points</div>
                      <div className="adm-stat-value">{totalPoints}</div>
                      <div className="adm-stat-sub">Community earned</div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="adm-card">
                    <div className="adm-card-title">Recent LinkedIn Activity</div>
                    <div className="adm-card-sub">Latest posts shared by Geo Monks</div>
                    {activities.slice(0, 5).map(a => (
                      <div key={a.id} className="adm-post-card">
                        <div
                          className="adm-post-avatar"
                          style={{ background: getAvatarColor(a.profiles?.display_name) }}
                        >
                          {getInitials(a.profiles?.display_name)}
                        </div>
                        <div className="adm-post-info">
                          <div className="adm-post-name">
                            {a.profiles?.display_name || 'Unknown Monk'}
                          </div>
                          <div className="adm-post-url">
                            🔗 {truncateUrl(a.linkedin_post_url)}
                          </div>
                          <div className="adm-post-date">
                            {formatDate(a.posted_at)}
                          </div>
                        </div>
                        
                          href={a.linkedin_post_url}
                          target="_blank"
                          rel="noreferrer"
                          className="adm-post-open"
                        <a>
                          Open ↗
                        </a>
                      </div>
                    ))}
                    {activities.length === 0 && <div className="adm-empty">No activity yet</div>}
                  </div>

                  {/* Top Monks */}
                  <div className="adm-card">
                    <div className="adm-card-title">Top Geo Monks</div>
                    <div className="adm-card-sub">Ranked by points earned</div>
                    {approvedMonks
                      .sort((a, b) => (b.points || 0) - (a.points || 0))
                      .slice(0, 5)
                      .map((monk, i) => (
                        <div key={monk.id} className="adm-monk-row">
                          <div style={{
                            fontFamily: 'Space Mono, monospace', fontSize: '12px',
                            color: i === 0 ? '#ff6b00' : '#333',
                            minWidth: '24px', fontWeight: '700'
                          }}>
                            {String(i + 1).padStart(2, '0')}
                          </div>
                          <div className="adm-avatar" style={{ background: getAvatarColor(monk.display_name) }}>
                            {getInitials(monk.display_name)}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div className="adm-monk-name">{monk.display_name || monk.full_name}</div>
                            <div className="adm-monk-meta">
                              <span>{monk.campaign_id || 'No campaign'}</span>
                            </div>
                          </div>
                          <div className="adm-monk-pts">{monk.points || 0} pts</div>
                        </div>
                      ))}
                    {approvedMonks.length === 0 && <div className="adm-empty">No approved monks yet</div>}
                  </div>
                </>
              )}

              {/* MONKS */}
              {activeTab === 'monks' && (
                <div className="adm-card">
                  <div className="adm-card-title">Geo Monks Management</div>
                  <div className="adm-card-sub">Approve registrations and assign monks to campaigns</div>

                  {monks.length === 0 && <div className="adm-empty">No monks yet</div>}

                  {/* Pending */}
                  {monks.filter(m => m.approval_status === 'pending').map(monk => (
                    <div key={monk.id} className="adm-monk-row">
                      <div className="adm-avatar" style={{ background: getAvatarColor(monk.display_name || monk.full_name) }}>
                        {getInitials(monk.display_name || monk.full_name)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="adm-monk-name">
                          {monk.full_name || monk.display_name || 'Unknown'}
                          <span className="adm-status-pill pending">PENDING</span>
                        </div>
                        <div className="adm-monk-meta">
                          <span>@{monk.username_handle || 'no username'}</span>
                          <span>Applied {formatDate(monk.joined_at)}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="adm-approve-btn" onClick={() => approveMonk(monk.id)}>✓ Approve</button>
                        <button className="adm-reject-btn" onClick={() => rejectMonk(monk.id)}>✕ Reject</button>
                      </div>
                    </div>
                  ))}

                  {/* Approved */}
                  {monks.filter(m => m.approval_status === 'approved').map(monk => (
                    <div key={monk.id} className="adm-monk-row">
                      <div className="adm-avatar" style={{ background: getAvatarColor(monk.display_name) }}>
                        {getInitials(monk.display_name)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="adm-monk-name">
                          {monk.display_name || monk.full_name}
                          <span className="adm-status-pill approved">APPROVED</span>
                        </div>
                        <div className="adm-monk-meta">
                          <span>@{monk.username_handle || 'no username'}</span>
                          {monk.linkedin_url ? (
                            <a href={monk.linkedin_url} target="_blank" rel="noreferrer" className="adm-li-link">🔗 LinkedIn</a>
                          ) : (
                            <span>No LinkedIn</span>
                          )}
                          <span>Groups: {Array.isArray(monk.joined_groups) ? monk.joined_groups.length : 0}</span>
                          <span>{monk.points || 0} pts</span>
                        </div>
                      </div>
                      <div className="adm-monk-pts">{monk.points || 0} pts</div>
                      <select
                        className="adm-campaign-select"
                        value={monk.campaign_id || ''}
                        onChange={e => assignCampaign(monk.id, e.target.value)}
                      >
                        <option value="">No Campaign</option>
                        {campaigns.map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  ))}

                  {/* Rejected */}
                  {monks.filter(m => m.approval_status === 'rejected').map(monk => (
                    <div key={monk.id} className="adm-monk-row" style={{ opacity: 0.5 }}>
                      <div className="adm-avatar" style={{ background: '#333' }}>
                        {getInitials(monk.display_name || monk.full_name)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="adm-monk-name">
                          {monk.full_name || monk.display_name || 'Unknown'}
                          <span className="adm-status-pill rejected">REJECTED</span>
                        </div>
                        <div className="adm-monk-meta">
                          <span>@{monk.username_handle || 'no username'}</span>
                        </div>
                      </div>
                      <button className="adm-approve-btn" onClick={() => approveMonk(monk.id)}>↩ Re-approve</button>
                    </div>
                  ))}
                </div>
              )}

              {/* CAMPAIGNS */}
              {activeTab === 'campaigns' && (
                <>
                  <div className="adm-card">
                    <div className="adm-card-title">Create New Campaign</div>
                    <div className="adm-card-sub">Add a new client campaign for Geo Monks to work on</div>
                    <div className="adm-form-grid">
                      <div className="adm-field">
                        <label className="adm-field-label">Campaign Name</label>
                        <input
                          className="adm-field-input"
                          placeholder="e.g. Fura Gems Campaign"
                          value={newCampaign.name}
                          onChange={e => setNewCampaign(p => ({ ...p, name: e.target.value }))}
                        />
                      </div>
                      <div className="adm-field">
                        <label className="adm-field-label">Client Name</label>
                        <input
                          className="adm-field-input"
                          placeholder="e.g. Fura Gems"
                          value={newCampaign.client_name}
                          onChange={e => setNewCampaign(p => ({ ...p, client_name: e.target.value }))}
                        />
                      </div>
                      <div className="adm-field">
                        <label className="adm-field-label">Website</label>
                        <input
                          className="adm-field-input"
                          placeholder="https://..."
                          value={newCampaign.website}
                          onChange={e => setNewCampaign(p => ({ ...p, website: e.target.value }))}
                        />
                      </div>
                      <div className="adm-field full">
                        <label className="adm-field-label">Description</label>
                        <textarea
                          className="adm-field-textarea"
                          placeholder="Describe the campaign and client..."
                          value={newCampaign.description}
                          onChange={e => setNewCampaign(p => ({ ...p, description: e.target.value }))}
                        />
                      </div>
                    </div>
                    <button
                      className={`adm-save-btn ${campaignSaved ? 'saved' : ''}`}
                      onClick={createCampaign}
                      disabled={savingCampaign}
                    >
                      {campaignSaved ? '✓ Created!' : savingCampaign ? 'Creating...' : 'Create Campaign →'}
                    </button>
                  </div>

                  {/* Campaign Cards with AI */}
                  <div className="adm-card">
                    <div className="adm-card-title">All Campaigns</div>
                    <div className="adm-card-sub">Manage campaigns and generate AI strategies</div>
                    {campaigns.map(c => (
                      <div key={c.id} className="adm-campaign-card">
                        <div className="adm-campaign-card-top">
                          <div className="adm-campaign-icon">💎</div>
                          <div style={{ flex: 1 }}>
                            <div className="adm-campaign-name">{c.name}</div>
                            <div className="adm-campaign-client">
                              {c.client_name} · {c.website}
                            </div>
                          </div>
                          <div className="adm-campaign-status">{c.status}</div>
                        </div>

                        {c.description && (
                          <div className="adm-campaign-desc">{c.description}</div>
                        )}

                        <button
                          className="adm-ai-btn"
                          onClick={() => generateCampaignIdeas(c)}
                          disabled={generatingIdeas[c.id]}
                        >
                          {generatingIdeas[c.id] ? (
                            <>
                              <div className="adm-ai-spinner" />
                              Generating Strategy...
                            </>
                          ) : campaignIdeas[c.id] ? (
                            '🔄 Regenerate AI Strategy'
                          ) : (
                            '✨ Generate AI Strategy & Tasks'
                          )}
                        </button>

                        {campaignIdeas[c.id] && !generatingIdeas[c.id] && (
                          <div className="adm-ideas-box">
                            <div className="adm-ideas-header">
                              <div className="adm-ideas-label">✨ AI Campaign Strategy</div>
                              <button
                                className="adm-ideas-copy"
                                onClick={() => navigator.clipboard.writeText(campaignIdeas[c.id])}
                              >
                                📋 Copy All
                              </button>
                            </div>
                            <div className="adm-ideas-content">
                              {campaignIdeas[c.id]}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {campaigns.length === 0 && <div className="adm-empty">No campaigns yet</div>}
                  </div>
                </>
              )}

              {/* TASKS */}
              {activeTab === 'tasks' && (
                <>
                  <div className="adm-card">
                    <div className="adm-card-title">Create New Task</div>
                    <div className="adm-card-sub">Add tasks for Geo Monks to complete</div>
                    <div className="adm-form-grid">
                      <div className="adm-field">
                        <label className="adm-field-label">Task Title</label>
                        <input
                          className="adm-field-input"
                          placeholder="e.g. Like Fura Gems latest post"
                          value={newTask.title}
                          onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                        />
                      </div>
                      <div className="adm-field">
                        <label className="adm-field-label">Campaign</label>
                        <select
                          className="adm-field-input"
                          value={newTask.campaign_name}
                          onChange={e => setNewTask(p => ({ ...p, campaign_name: e.target.value }))}
                          style={{ cursor: 'pointer' }}
                        >
                          <option value="">Select campaign</option>
                          {campaigns.map(c => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="adm-field">
                        <label className="adm-field-label">Points Reward</label>
                        <input
                          className="adm-field-input"
                          type="number"
                          placeholder="10"
                          value={newTask.points_reward}
                          onChange={e => setNewTask(p => ({ ...p, points_reward: parseInt(e.target.value) || 0 }))}
                        />
                      </div>
                      <div className="adm-field full">
                        <label className="adm-field-label">Description</label>
                        <textarea
                          className="adm-field-textarea"
                          placeholder="Describe what the monk needs to do..."
                          value={newTask.description}
                          onChange={e => setNewTask(p => ({ ...p, description: e.target.value }))}
                        />
                      </div>
                    </div>
                    <button
                      className={`adm-save-btn ${taskSaved ? 'saved' : ''}`}
                      onClick={createTask}
                      disabled={savingTask}
                    >
                      {taskSaved ? '✓ Task Created!' : savingTask ? 'Creating...' : 'Create Task →'}
                    </button>
                  </div>

                  <div className="adm-card">
                    <div className="adm-card-title">All Tasks</div>
                    <div className="adm-card-sub">Manage existing tasks</div>
                    {tasks.map(task => (
                      <div key={task.id} className="adm-task-row">
                        <div className="adm-task-pts">+{task.points_reward}pts</div>
                        <div className="adm-task-name">{task.title}</div>
                        <div className="adm-task-campaign">{task.campaign_name}</div>
                        <button className="adm-delete-btn" onClick={() => deleteTask(task.id)}>Delete</button>
                      </div>
                    ))}
                    {tasks.length === 0 && <div className="adm-empty">No tasks yet</div>}
                  </div>
                </>
              )}

              {/* ACTIVITY */}
              {activeTab === 'activity' && (
                <div className="adm-card">
                  <div className="adm-card-title">LinkedIn Activity Monitor</div>
                  <div className="adm-card-sub">All posts shared by Geo Monks</div>
                  {activities.map(a => (
                    <div key={a.id} className="adm-post-card">
                      <div
                        className="adm-post-avatar"
                        style={{ background: getAvatarColor(a.profiles?.display_name) }}
                      >
                        {getInitials(a.profiles?.display_name)}
                      </div>
                      <div className="adm-post-info">
                        <div className="adm-post-name">
                          {a.profiles?.display_name || 'Unknown Monk'}
                        </div>
                        <div className="adm-post-url">
                          🔗 {truncateUrl(a.linkedin_post_url)}
                        </div>
                        <div className="adm-post-date">
                          {formatDate(a.posted_at)}
                        </div>
                      </div>
                      
                        href={a.linkedin_post_url}
                        target="_blank"
                        rel="noreferrer"
                        className="adm-post-open"
                      <a>
                        Open ↗
                      </a>
                    </div>
                  ))}
                  {activities.length === 0 && <div className="adm-empty">No LinkedIn activity yet</div>}
                </div>
              )}

              {/* NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <div className="adm-card">
                  <div className="adm-card-title">Notifications</div>
                  <div className="adm-card-sub">System alerts and monk activity updates</div>
                  {notifications.length === 0 ? (
                    <div className="adm-empty">No notifications yet</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="adm-notif-row">
                        <div className="adm-notif-dot" />
                        <div className="adm-notif-msg">{n.message}</div>
                        <div className="adm-notif-time">{formatDate(n.created_at)}</div>
                      </div>
                    ))
                  )}
                </div>
              )}

            </>
          )}
        </div>
      </div>
    </>
  )
}