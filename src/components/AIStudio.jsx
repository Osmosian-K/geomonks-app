import { useState } from 'react'

const TARGET_PEOPLE = [
  { name: 'Jewelry Designers', description: 'Independent and studio jewelry designers looking for ethically sourced gemstones', icon: '💍' },
  { name: 'Luxury Brand Buyers', description: 'Procurement managers at luxury jewelry houses like Cartier, Tiffany, Van Cleef', icon: '🏢' },
  { name: 'ESG Investors', description: 'Investment funds focused on ethical and sustainable mining operations', icon: '📈' },
  { name: 'Gemologists', description: 'Certified gemologists and appraisers who work with colored stones', icon: '🔬' },
  { name: 'Sustainability Officers', description: 'CSR and sustainability executives at luxury goods companies', icon: '🌿' },
  { name: 'Mining Professionals', description: 'Senior professionals in the colored gemstone mining sector', icon: '⛏' },
]

export default function AIStudio({ session, profile }) {
  const CAMPAIGN = {
  name: profile?.campaign_id || 'Fura Gems',
  website: 'https://furagems.com',
  description: 'Fura Gems is a leading ethical gemstone mining company specializing in emeralds from Colombia, rubies from Mozambique, and sapphires from Australia. They are committed to responsible mining, community development, and environmental sustainability.',
  targets: 'Jewelry designers, gemstone traders, luxury brand buyers, ESG investors, mining industry professionals, gemologists, sustainability officers in luxury goods companies',
  tone: 'Professional, authoritative, passionate about ethical sourcing',
  keywords: 'ethical mining, colored gemstones, emeralds, rubies, sapphires, responsible sourcing, sustainability, ESG'
}
  const [activeSection, setActiveSection] = useState('posts')
  const [generatingPost, setGeneratingPost] = useState(false)
  const [generatedPost, setGeneratedPost] = useState('')
  const [postTone, setPostTone] = useState('professional')
  const [postFocus, setPostFocus] = useState('brand_awareness')
  const [copiedPost, setCopiedPost] = useState(false)

  const [selectedTarget, setSelectedTarget] = useState(null)
  const [generatingDM, setGeneratingDM] = useState(false)
  const [generatedDM, setGeneratedDM] = useState('')
  const [copiedDM, setCopiedDM] = useState(false)

  const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY

  const callGroq = async (systemPrompt, userPrompt) => {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1000,
        temperature: 0.75,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    })
    const data = await response.json()
    return data.choices?.[0]?.message?.content?.trim() || ''
  }

  const generatePost = async () => {
    setGeneratingPost(true)
    setGeneratedPost('')

    const toneMap = {
      professional: 'authoritative and professional',
      storytelling: 'storytelling and emotional',
      educational: 'educational and informative',
      provocative: 'bold and thought-provoking'
    }

    const focusMap = {
      brand_awareness: 'building brand awareness and recognition for Fura Gems',
      ethical_sourcing: 'highlighting ethical and responsible gemstone sourcing practices',
      industry_insight: 'sharing a unique insight about the colored gemstone mining industry',
      sustainability: 'showcasing sustainability and ESG commitments'
    }

    const system = `You are a world-class LinkedIn content strategist specializing in the mining, gemstone and luxury goods industry. You write posts that get high engagement from industry professionals. Your writing is sharp, human, and never sounds like AI.`

    const user = `Write a LinkedIn post for Fura Gems with these specifications:

COMPANY: ${CAMPAIGN.name}
DESCRIPTION: ${CAMPAIGN.description}
TONE: ${toneMap[postTone]}
FOCUS: ${focusMap[postFocus]}
TARGET AUDIENCE: ${CAMPAIGN.targets}
KEYWORDS TO NATURALLY INCLUDE: ${CAMPAIGN.keywords}

POST REQUIREMENTS:
- 150-250 words
- Start with a powerful hook (not "I" or "We")
- Include 2-3 short paragraphs
- Add 3-5 relevant hashtags at the end
- Sound completely human, never like AI or marketing copy
- Include a subtle call to action
- Make it highly shareable among mining and luxury goods professionals

Write ONLY the post content. No preamble, no explanation.`

    try {
      const post = await callGroq(system, user)
      setGeneratedPost(post)
    } catch (err) {
      setGeneratedPost('Failed to generate post. Please check your API key and try again.')
    }

    setGeneratingPost(false)
  }

  const generateDM = async (target) => {
    setSelectedTarget(target)
    setGeneratingDM(true)
    setGeneratedDM('')

    const system = `You are an expert in account-based marketing and LinkedIn outreach for the mining and luxury goods industry. You write DMs that feel completely human, warm, and never salesy. Your messages get replies because they offer genuine value.`

    const user = `Write a LinkedIn DM from a Fura Gems representative to a ${target.name}.

TARGET PROFILE: ${target.description}
SENDER: A professional representing Fura Gems
COMPANY: ${CAMPAIGN.description}

DM REQUIREMENTS:
- Maximum 80 words
- Personalized opening that shows you know their work
- One clear value proposition
- Soft call to action (not pushy)
- Sound completely human and conversational
- Never mention "AI" or sound automated
- Reference something specific about their role

Write ONLY the DM message. No preamble.`

    try {
      const dm = await callGroq(system, user)
      setGeneratedDM(dm)
    } catch (err) {
      setGeneratedDM('Failed to generate DM. Please try again.')
    }

    setGeneratingDM(false)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap');

        .ai-root { font-family: 'Inter Tight', sans-serif; }

        .ai-header {
          background: #fff;
          border: 1px solid #eee;
          border-radius: 16px;
          padding: 24px 28px;
          margin-bottom: 20px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .ai-header-left h2 {
          font-size: 18px;
          font-weight: 800;
          color: #111;
          margin-bottom: 4px;
          letter-spacing: -0.3px;
        }

        .ai-header-left p {
          font-size: 13px;
          color: #999;
        }

        .ai-campaign-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #fff7f0;
          border: 1px solid #ffd4b0;
          color: #ff6b00;
          font-size: 11px;
          font-weight: 700;
          padding: 6px 14px;
          border-radius: 20px;
          letter-spacing: 0.5px;
        }

        .ai-campaign-dot {
          width: 6px;
          height: 6px;
          background: #ff6b00;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        .ai-sections {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .ai-section-btn {
          flex: 1;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1px solid #eee;
          background: #fff;
          color: #888;
          font-size: 13px;
          font-weight: 600;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          text-align: center;
        }

        .ai-section-btn.active {
          background: #0a0a08;
          border-color: #0a0a08;
          color: #fff;
        }

        .ai-section-btn:hover:not(.active) {
          border-color: #ccc;
          color: #333;
        }

        .ai-card {
          background: #fff;
          border: 1px solid #eee;
          border-radius: 16px;
          padding: 28px;
          margin-bottom: 20px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }

        .ai-card-title {
          font-size: 15px;
          font-weight: 700;
          color: #111;
          margin-bottom: 4px;
        }

        .ai-card-sub {
          font-size: 13px;
          color: #999;
          margin-bottom: 20px;
        }

        .ai-options-row {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .ai-option-group {
          flex: 1;
          min-width: 180px;
        }

        .ai-option-label {
          font-size: 11px;
          font-weight: 700;
          color: #aaa;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          margin-bottom: 8px;
        }

        .ai-option-select {
          width: 100%;
          padding: 10px 14px;
          border-radius: 9px;
          border: 1px solid #e8e8e8;
          background: #fafafa;
          color: #111;
          font-size: 13px;
          font-family: 'Inter Tight', sans-serif;
          font-weight: 500;
          outline: none;
          cursor: pointer;
          transition: border-color 0.2s;
        }

        .ai-option-select:focus { border-color: #ff6b00; }

        .ai-generate-btn {
          width: 100%;
          padding: 14px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #0a0a08, #2a2a28);
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }

        .ai-generate-btn:hover {
          background: linear-gradient(135deg, #ff6b00, #ff9500);
          box-shadow: 0 4px 16px rgba(255,107,0,0.3);
        }

        .ai-generate-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .ai-result-box {
          margin-top: 20px;
          border: 1px solid #eee;
          border-radius: 12px;
          overflow: hidden;
        }

        .ai-result-header {
          background: #f7f7f7;
          border-bottom: 1px solid #eee;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .ai-result-label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }

        .ai-copy-btn {
          background: #0a0a08;
          border: none;
          color: #fff;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
        }

        .ai-copy-btn:hover { background: #ff6b00; }

        .ai-result-text {
          padding: 20px;
          font-size: 14px;
          color: #333;
          line-height: 1.75;
          white-space: pre-wrap;
          font-weight: 400;
        }

        .ai-result-actions {
          padding: 12px 16px;
          border-top: 1px solid #eee;
          display: flex;
          gap: 8px;
          background: #fafafa;
        }

        .ai-action-btn {
          padding: 8px 18px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .ai-action-btn.primary {
          background: linear-gradient(135deg, #ff6b00, #ff9500);
          color: #fff;
          box-shadow: 0 2px 8px rgba(255,107,0,0.2);
        }

        .ai-action-btn.secondary {
          background: #fff;
          color: #555;
          border: 1px solid #e0e0e0;
        }

        .ai-action-btn:hover { opacity: 0.88; }

        /* TARGET CARDS */
        .ai-targets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .ai-target-card {
          background: #fafafa;
          border: 1px solid #eee;
          border-radius: 12px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .ai-target-card:hover {
          border-color: #ff6b00;
          box-shadow: 0 4px 16px rgba(255,107,0,0.1);
          background: #fff;
        }

        .ai-target-card.selected {
          border-color: #ff6b00;
          background: #fff7f0;
        }

        .ai-target-icon {
          font-size: 28px;
          margin-bottom: 10px;
        }

        .ai-target-name {
          font-size: 14px;
          font-weight: 700;
          color: #111;
          margin-bottom: 5px;
        }

        .ai-target-desc {
          font-size: 12px;
          color: #888;
          line-height: 1.5;
          margin-bottom: 12px;
        }

        .ai-target-btn {
          width: 100%;
          padding: 8px;
          border-radius: 7px;
          border: none;
          background: #0a0a08;
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          font-family: 'Inter Tight', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
        }

        .ai-target-btn:hover { background: #ff6b00; }
        .ai-target-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .ai-loading {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 20px;
          color: #999;
          font-size: 13px;
        }

        .ai-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid #eee;
          border-top-color: #ff6b00;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .ai-brief-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .ai-brief-item {
          background: #fafafa;
          border: 1px solid #eee;
          border-radius: 10px;
          padding: 16px;
        }

        .ai-brief-key {
          font-size: 11px;
          font-weight: 700;
          color: #aaa;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          margin-bottom: 6px;
        }

        .ai-brief-val {
          font-size: 13px;
          color: #333;
          line-height: 1.5;
          font-weight: 400;
        }
      `}</style>

      <div className="ai-root">

        {/* Header */}
        <div className="ai-header">
          <div className="ai-header-left">
            <h2>✨ AI Content Studio</h2>
            <p>Generate LinkedIn posts, identify targets, and craft personalized DMs</p>
          </div>
          <div className="ai-campaign-tag">
            <div className="ai-campaign-dot" />
            💎 Fura Gems Campaign
          </div>
        </div>

        {/* Section Switcher */}
        <div className="ai-sections">
          {[
            { id: 'posts', label: '📝 LinkedIn Posts' },
            { id: 'targets', label: '🎯 Target People & DMs' },
            { id: 'brief', label: '📋 Campaign Brief' },
          ].map(s => (
            <button
              key={s.id}
              className={`ai-section-btn ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => setActiveSection(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* POSTS SECTION */}
        {activeSection === 'posts' && (
          <div className="ai-card">
            <div className="ai-card-title">Generate LinkedIn Post</div>
            <div className="ai-card-sub">
              AI will analyze Fura Gems campaign needs and write a high-performing LinkedIn post
            </div>

            <div className="ai-options-row">
              <div className="ai-option-group">
                <div className="ai-option-label">Post Tone</div>
                <select
                  className="ai-option-select"
                  value={postTone}
                  onChange={e => setPostTone(e.target.value)}
                >
                  <option value="professional">Professional & Authoritative</option>
                  <option value="storytelling">Storytelling & Emotional</option>
                  <option value="educational">Educational & Informative</option>
                  <option value="provocative">Bold & Thought-Provoking</option>
                </select>
              </div>
              <div className="ai-option-group">
                <div className="ai-option-label">Post Focus</div>
                <select
                  className="ai-option-select"
                  value={postFocus}
                  onChange={e => setPostFocus(e.target.value)}
                >
                  <option value="brand_awareness">Brand Awareness</option>
                  <option value="ethical_sourcing">Ethical Sourcing</option>
                  <option value="industry_insight">Industry Insight</option>
                  <option value="sustainability">Sustainability & ESG</option>
                </select>
              </div>
            </div>

            <button
              className="ai-generate-btn"
              onClick={generatePost}
              disabled={generatingPost}
            >
              {generatingPost ? (
                <>
                  <div className="ai-spinner" />
                  Writing your post...
                </>
              ) : (
                <>✨ Generate LinkedIn Post</>
              )}
            </button>

            {generatedPost && (
              <div className="ai-result-box">
                <div className="ai-result-header">
                  <div className="ai-result-label">✅ Generated Post — Ready to Publish</div>
                  <button
                    className="ai-copy-btn"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedPost)
                      setCopiedPost(true)
                      setTimeout(() => setCopiedPost(false), 2000)
                    }}
                  >
                    {copiedPost ? '✓ Copied!' : '📋 Copy'}
                  </button>
                </div>
                <div className="ai-result-text">{generatedPost}</div>
                <div className="ai-result-actions">
                  <button
                    className="ai-action-btn primary"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedPost)
                      window.open('https://www.linkedin.com/post/new/', '_blank')
                    }}
                  >
                    🚀 Copy & Post on LinkedIn
                  </button>
                  <button
                    className="ai-action-btn secondary"
                    onClick={generatePost}
                  >
                    🔄 Regenerate
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TARGETS SECTION */}
        {activeSection === 'targets' && (
          <>
            <div className="ai-card">
              <div className="ai-card-title">🎯 Account Based Marketing Targets</div>
              <div className="ai-card-sub">
                Select a target audience and AI will write a personalized DM to send on LinkedIn
              </div>
              <div className="ai-targets-grid">
                {TARGET_PEOPLE.map(target => (
                  <div
                    key={target.name}
                    className={`ai-target-card ${selectedTarget?.name === target.name ? 'selected' : ''}`}
                  >
                    <div className="ai-target-icon">{target.icon}</div>
                    <div className="ai-target-name">{target.name}</div>
                    <div className="ai-target-desc">{target.description}</div>
                    <button
                      className="ai-target-btn"
                      onClick={() => generateDM(target)}
                      disabled={generatingDM}
                    >
                      {generatingDM && selectedTarget?.name === target.name
                        ? '⏳ Writing...'
                        : '✍️ Generate DM'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* DM Result */}
            {(generatingDM || generatedDM) && (
              <div className="ai-card">
                <div className="ai-card-title">
                  ✉️ Personalized DM for {selectedTarget?.name}
                </div>
                <div className="ai-card-sub">
                  Copy this message and send it directly on LinkedIn
                </div>

                {generatingDM ? (
                  <div className="ai-loading">
                    <div className="ai-spinner" />
                    Writing a human-like DM...
                  </div>
                ) : (
                  <div className="ai-result-box">
                    <div className="ai-result-header">
                      <div className="ai-result-label">✅ DM Ready to Send</div>
                      <button
                        className="ai-copy-btn"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedDM)
                          setCopiedDM(true)
                          setTimeout(() => setCopiedDM(false), 2000)
                        }}
                      >
                        {copiedDM ? '✓ Copied!' : '📋 Copy'}
                      </button>
                    </div>
                    <div className="ai-result-text">{generatedDM}</div>
                    <div className="ai-result-actions">
                      <button
                        className="ai-action-btn primary"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedDM)
                          window.open('https://www.linkedin.com/messaging/', '_blank')
                        }}
                      >
                        📨 Copy & Open LinkedIn Messages
                      </button>
                      <button
                        className="ai-action-btn secondary"
                        onClick={() => generateDM(selectedTarget)}
                      >
                        🔄 Regenerate
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* BRIEF SECTION */}
        {activeSection === 'brief' && (
          <div className="ai-card">
            <div className="ai-card-title">📋 Campaign Brief — Fura Gems</div>
            <div className="ai-card-sub">
              This brief is used by AI to generate all content and outreach
            </div>
            <div className="ai-brief-grid">
              {[
                { key: 'Company', val: CAMPAIGN.name },
                { key: 'Website', val: CAMPAIGN.website },
                { key: 'Description', val: CAMPAIGN.description },
                { key: 'Target Audience', val: CAMPAIGN.targets },
                { key: 'Tone', val: CAMPAIGN.tone },
                { key: 'Keywords', val: CAMPAIGN.keywords },
              ].map(item => (
                <div key={item.key} className="ai-brief-item">
                  <div className="ai-brief-key">{item.key}</div>
                  <div className="ai-brief-val">{item.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </>
  )
}