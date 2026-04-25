import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function ActivityFeed({ session }) {
  const [activities, setActivities] = useState([])
  const [postUrl, setPostUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [generatingComment, setGeneratingComment] = useState({})
  const [aiComments, setAiComments] = useState({})
  const [copied, setCopied] = useState({})

  useEffect(() => {
    fetchActivities()
  }, [])

  const fetchActivities = async () => {
    const { data } = await supabase
      .from('activity_feed')
      .select('*, profiles(display_name, linkedin_url)')
      .order('posted_at', { ascending: false })
    setActivities(data || [])
    setLoading(false)
  }

  const submitActivity = async () => {
    if (!postUrl.trim()) return
    setSubmitting(true)
    await supabase.from('activity_feed').insert({
      user_id: session.user.id,
      linkedin_post_url: postUrl,
    })
    setPostUrl('')
    await fetchActivities()
    setSubmitting(false)
  }

  const generateComment = async (activity) => {
  setGeneratingComment(prev => ({ ...prev, [activity.id]: true }))

  const postUrl = activity.linkedin_post_url
  const posterName = activity.profiles?.display_name || 'a community member'

  // Extract post context from URL
  const urlContext = postUrl
    .replace('https://www.linkedin.com/posts/', '')
    .replace(/-ugcPost.*/g, '')
    .replace(/-/g, ' ')
    .slice(0, 100)

  const prompt = `You are a senior professional in the mining and geoscience industry with 15 years of experience.

A colleague named ${posterName} shared a LinkedIn post. Based on the post URL context below, write the most relevant, insightful and engaging comment possible.

Post URL context: "${urlContext}"
Campaign context: This is for a company for which the colleage posted on Linkedin.

Rules for the comment:
- 4-5 sentences maximum
- Sound like a real industry professional, not a bot
- Be specific to the topic suggested by the URL context
- Add genuine value or insight
- End with a question or call to engagement when appropriate
- NEVER mention AI, automation or that this was generated
- Write in first person

Reply with ONLY the comment. No quotes, no explanation, just the comment itself.`

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 150,
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content: 'You are a senior mining and geoscience industry professional. You write concise, insightful LinkedIn comments that sound completely human and genuine.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    })

    const data = await response.json()
    const comment = data.choices?.[0]?.message?.content?.trim() || 'Could not generate comment.'
    setAiComments(prev => ({ ...prev, [activity.id]: comment }))
  } catch (err) {
    setAiComments(prev => ({ ...prev, [activity.id]: 'Could not generate comment. Please try again.' }))
  }

  setGeneratingComment(prev => ({ ...prev, [activity.id]: false }))
}

  const copyAndOpen = (activityId, url) => {
    const comment = aiComments[activityId]
    if (comment) {
      navigator.clipboard.writeText(comment)
      setCopied(prev => ({ ...prev, [activityId]: true }))
      setTimeout(() => setCopied(prev => ({ ...prev, [activityId]: false })), 2000)
    }
    window.open(url, '_blank')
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

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap');
        .feed-root { font-family: 'Inter Tight', sans-serif; }
        .feed-card {
          background: #fff; border: 1px solid #eee; border-radius: 16px;
          padding: 28px; box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .feed-title { font-size: 16px; font-weight: 700; color: #111; margin-bottom: 4px; }
        .feed-subtitle { font-size: 13px; color: #999; margin-bottom: 24px; }
        .feed-input-row { display: flex; gap: 10px; margin-bottom: 28px; }
        .feed-input {
          flex: 1; padding: 11px 14px; border-radius: 9px;
          border: 1px solid #e0e0e0; background: #fafafa; color: #111;
          font-size: 13px; font-family: 'Inter Tight', sans-serif;
          outline: none; transition: border-color 0.2s, box-shadow 0.2s;
        }
        .feed-input:focus {
          border-color: #ff6b00; box-shadow: 0 0 0 3px rgba(255,107,0,0.08); background: #fff;
        }
        .feed-input::placeholder { color: #bbb; }
        .feed-post-btn {
          background: linear-gradient(135deg, #ff6b00, #ff9500); border: none; color: #fff;
          padding: 11px 20px; border-radius: 9px; font-size: 13px; font-weight: 700;
          font-family: 'Inter Tight', sans-serif; cursor: pointer; white-space: nowrap;
          box-shadow: 0 2px 8px rgba(255,107,0,0.2); transition: opacity 0.2s;
        }
        .feed-post-btn:hover { opacity: 0.88; }
        .feed-post-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .feed-divider { height: 1px; background: #f0f0f0; margin-bottom: 24px; }

        .feed-item {
          margin-bottom: 20px; border: 1px solid #eee; border-radius: 14px;
          overflow: hidden; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.04);
          transition: box-shadow 0.2s;
        }
        .feed-item:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); }

        .feed-item-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px 18px 14px 18px;
        }
        .feed-avatar {
          width: 42px; height: 42px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 800; color: #fff; flex-shrink: 0;
        }
        .feed-item-name { font-size: 14px; font-weight: 700; color: #111; }
        .feed-item-name.you { color: #ff6b00; }
        .feed-item-time { font-size: 11px; color: #bbb; font-weight: 500; margin-top: 2px; }
        .feed-own-tag {
          font-size: 11px; background: #fff7f0; color: #ff6b00;
          border: 1px solid #ffd4b0; padding: 3px 10px; border-radius: 20px; font-weight: 600;
        }

        /* PREVIEW CARD */
        .feed-preview {
          margin: 0 16px 16px 16px; border-radius: 12px; overflow: hidden;
          border: 1px solid #e0e0e0; background: #fff;
        }
        .feed-preview-banner {
          height: 80px;
          background: linear-gradient(135deg, #004182 0%, #0077b5 50%, #00a0dc 100%);
          display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden;
        }
        .feed-preview-banner-pattern {
          position: absolute; inset: 0;
          background-image: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.08) 0%, transparent 40%);
        }
        .feed-preview-banner-text {
          color: #fff; font-size: 13px; font-weight: 700;
          letter-spacing: 0.3px; z-index: 1; display: flex; align-items: center; gap: 8px;
        }
        .feed-preview-li-badge {
          background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.3);
          border-radius: 6px; padding: 4px 10px; font-size: 12px; font-weight: 800;
        }
        .feed-preview-bottom {
          padding: 12px 14px; display: flex; align-items: center;
          justify-content: space-between; background: #f8f9fa;
          border-top: 1px solid #e8e8e8;
        }
        .feed-preview-url {
          font-size: 11px; color: #0077b5; font-weight: 500;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 80%;
        }
        .feed-preview-open {
          font-size: 11px; color: #0077b5; font-weight: 700;
          text-decoration: none; white-space: nowrap;
          display: flex; align-items: center; gap: 4px;
        }
        .feed-preview-open:hover { text-decoration: underline; }

        /* AI COMMENT BOX */
        .feed-ai-box {
          margin: 0 16px 16px 16px; border-radius: 12px;
          border: 1px solid #e8f0fe; background: #f8faff; overflow: hidden;
        }
        .feed-ai-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 14px; background: #eef2ff; border-bottom: 1px solid #e0e8ff;
        }
        .feed-ai-label {
          font-size: 12px; font-weight: 700; color: #4a6cf7;
          display: flex; align-items: center; gap: 6px;
        }
        .feed-ai-generate-btn {
          background: linear-gradient(135deg, #4a6cf7, #7c3aed);
          border: none; color: #fff; padding: 5px 12px; border-radius: 6px;
          font-size: 11px; font-weight: 700; cursor: pointer;
          font-family: 'Inter Tight', sans-serif; transition: opacity 0.2s;
        }
        .feed-ai-generate-btn:hover { opacity: 0.88; }
        .feed-ai-generate-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .feed-ai-comment-text {
          padding: 12px 14px; font-size: 13px; color: #333;
          line-height: 1.6; font-style: italic;
        }
        .feed-ai-actions {
          display: flex; gap: 8px; padding: 0 14px 12px 14px;
        }
        .feed-ai-copy-btn {
          background: #4a6cf7; border: none; color: #fff;
          padding: 7px 14px; border-radius: 7px; font-size: 12px;
          font-weight: 700; cursor: pointer; font-family: 'Inter Tight', sans-serif;
          transition: opacity 0.2s; display: flex; align-items: center; gap: 5px;
        }
        .feed-ai-copy-btn:hover { opacity: 0.88; }
        .feed-ai-open-btn {
          background: #0077b5; border: none; color: #fff;
          padding: 7px 14px; border-radius: 7px; font-size: 12px;
          font-weight: 700; cursor: pointer; font-family: 'Inter Tight', sans-serif;
          transition: opacity 0.2s; display: flex; align-items: center; gap: 5px;
          text-decoration: none;
        }
        .feed-ai-open-btn:hover { opacity: 0.88; }

        .feed-empty { text-align: center; padding: 40px 32px; color: #bbb; font-size: 14px; }
        .feed-empty-icon { font-size: 32px; margin-bottom: 12px; }
      `}</style>

      <div className="feed-root">
        <div className="feed-card">
          <div className="feed-title">🌐 Community Activity Feed</div>
          <div className="feed-subtitle">
            Share your LinkedIn posts so fellow Geo Monks can engage for organic growth.
          </div>

          <div className="feed-input-row">
            <input
              className="feed-input"
              type="text"
              placeholder="Paste your LinkedIn post URL here..."
              value={postUrl}
              onChange={e => setPostUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submitActivity()}
            />
            <button
              className="feed-post-btn"
              onClick={submitActivity}
              disabled={submitting || !postUrl.trim()}
            >
              {submitting ? '...' : 'Share →'}
            </button>
          </div>

          <div className="feed-divider" />

          {loading ? (
            <div className="feed-empty">
              <div className="feed-empty-icon">⏳</div>
              Loading feed...
            </div>
          ) : activities.length === 0 ? (
            <div className="feed-empty">
              <div className="feed-empty-icon">🚀</div>
              No posts yet. Share your first LinkedIn post!
            </div>
          ) : (
            activities.map(activity => {
              const isOwn = activity.user_id === session.user.id
              const name = activity.profiles?.display_name || 'Geo Monk'
              const color = getAvatarColor(name)
              const url = activity.linkedin_post_url
              const aiComment = aiComments[activity.id]
              const isGenerating = generatingComment[activity.id]

              return (
                <div key={activity.id} className="feed-item">

                  {/* Header */}
                  <div className="feed-item-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="feed-avatar" style={{ background: color }}>
                        {getInitials(name)}
                      </div>
                      <div>
                        <div className={`feed-item-name ${isOwn ? 'you' : ''}`}>{name}</div>
                        <div className="feed-item-time">
                          {timeAgo(activity.posted_at)} · 💎 Fura Gems
                        </div>
                      </div>
                    </div>
                    {isOwn && <span className="feed-own-tag">Your post</span>}
                  </div>

                  {/* Post Preview */}
                  <div className="feed-preview">
                    <div className="feed-preview-banner">
                      <div className="feed-preview-banner-pattern" />
                      <div className="feed-preview-banner-text">
                        <span className="feed-preview-li-badge">in</span>
                        LinkedIn Post · Shared by {name}
                      </div>
                    </div>
                    <div className="feed-preview-bottom">
                      <div className="feed-preview-url">🔗 {url}</div>
                      <a href={url} target="_blank" rel="noreferrer" className="feed-preview-open">
                        Open ↗
                      </a>
                    </div>
                  </div>

                  {/* AI Comment Box */}
                  {!isOwn && (
                    <div className="feed-ai-box">
                      <div className="feed-ai-header">
                        <div className="feed-ai-label">
                          ✨ AI Suggested Comment
                        </div>
                        <button
                          className="feed-ai-generate-btn"
                          onClick={() => generateComment(activity)}
                          disabled={isGenerating}
                        >
                          {isGenerating ? '⏳ Generating...' : aiComment ? '🔄 Regenerate' : '✨ Generate'}
                        </button>
                      </div>

                      {isGenerating && (
                        <div className="feed-ai-comment-text" style={{ color: '#999' }}>
                          Writing a professional comment for you...
                        </div>
                      )}

                      {aiComment && !isGenerating && (
                        <>
                          <div className="feed-ai-comment-text">
                            "{aiComment}"
                          </div>
                          <div className="feed-ai-actions">
                            <button
                              className="feed-ai-copy-btn"
                              onClick={() => {
                                navigator.clipboard.writeText(aiComment)
                                setCopied(prev => ({ ...prev, [activity.id]: true }))
                                setTimeout(() => setCopied(prev => ({ ...prev, [activity.id]: false })), 2000)
                              }}
                            >
                              {copied[activity.id] ? '✓ Copied!' : '📋 Copy Comment'}
                            </button>
                            
                            <a  href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="feed-ai-open-btn"
                            >
                              💬 Open Post to Comment
                            </a>
                          </div>
                        </>
                      )}

                      {!aiComment && !isGenerating && (
                        <div className="feed-ai-comment-text" style={{ color: '#bbb' }}>
                          Click Generate to get an AI-written comment you can paste on this post.
                        </div>
                      )}
                    </div>
                  )}

                </div>
              )
            })
          )}
        </div>
      </div>
    </>
  )
}