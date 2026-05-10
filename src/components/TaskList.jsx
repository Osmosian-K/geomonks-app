import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function TaskList({ session, onPointsUpdate, campaignName }) {
  const [tasks, setTasks] = useState([])
  const [completedIds, setCompletedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(null)

  useEffect(() => {
    fetchTasksAndCompleted()
  }, [session])

  const fetchTasksAndCompleted = async () => {
    const { data: allTasks } = await supabase
      .from('tasks')
      .select('*')
      .eq('campaign_name', campaignName)

    const { data: userTasks } = await supabase
      .from('user_tasks')
      .select('task_id')
      .eq('user_id', session.user.id)

    setTasks(allTasks || [])
    setCompletedIds((userTasks || []).map(t => t.task_id))
    setLoading(false)
  }

  const completeTask = async (task) => {
    setSubmitting(task.id)

    await supabase.from('user_tasks').insert({
      user_id: session.user.id,
      task_id: task.id
    })

    const { data: profile } = await supabase
      .from('profiles')
      .select('points')
      .eq('id', session.user.id)
      .single()

    const newPoints = (profile?.points || 0) + task.points_reward

    await supabase.from('profiles')
      .update({ points: newPoints })
      .eq('id', session.user.id)

    setCompletedIds(prev => [...prev, task.id])
    onPointsUpdate(newPoints)
    setSubmitting(null)
  }

  if (loading) return (
    <p style={{ color: '#aaa', textAlign: 'center', fontFamily: 'Inter Tight, sans-serif' }}>
      Loading tasks...
    </p>
  )

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&display=swap');

        .task-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding: 18px 20px;
          border-radius: 12px;
          margin-bottom: 10px;
          font-family: 'Inter Tight', sans-serif;
          transition: box-shadow 0.2s;
        }

        .task-row:hover {
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }

        .task-row.pending {
          background: #fafafa;
          border: 1px solid #eeeeee;
        }

        .task-row.completed {
          background: #f0faf4;
          border: 1px solid #c3e6d0;
        }

        .task-title {
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .task-title.pending { color: #111; }
        .task-title.completed { color: #1e7e45; }

        .task-desc {
          font-size: 13px;
          color: #888;
          line-height: 1.5;
          margin: 0;
        }

        .task-points {
          font-size: 13px;
          font-weight: 700;
          color: #ff6b00;
          margin-bottom: 8px;
          text-align: center;
          white-space: nowrap;
        }

        .task-done-label {
          font-size: 13px;
          font-weight: 700;
          color: #1e7e45;
          text-align: center;
        }

        .task-mark-btn {
          background: linear-gradient(135deg, #ff6b00, #ff9500);
          border: none;
          color: #fff;
          padding: 8px 18px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
          font-family: 'Inter Tight', sans-serif;
          box-shadow: 0 2px 8px rgba(255,107,0,0.2);
          transition: opacity 0.2s;
          white-space: nowrap;
        }

        .task-mark-btn:hover { opacity: 0.88; }
        .task-mark-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>

      <div>
        {tasks.map(task => {
          const isCompleted = completedIds.includes(task.id)
          return (
            <div
              key={task.id}
              className={`task-row ${isCompleted ? 'completed' : 'pending'}`}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                  <span style={{ fontSize: '15px' }}>{isCompleted ? '✅' : '📌'}</span>
                  <div className={`task-title ${isCompleted ? 'completed' : 'pending'}`}>
                    {task.title}
                  </div>
                </div>
                <p className="task-desc">{task.description}</p>
              </div>
              <div style={{ textAlign: 'center', minWidth: '90px' }}>
                <div className="task-points">+{task.points_reward} pts</div>
                {isCompleted ? (
                  <div className="task-done-label">✓ Done!</div>
                ) : (
                  <button
                    className="task-mark-btn"
                    onClick={() => completeTask(task)}
                    disabled={submitting === task.id}
                  >
                    {submitting === task.id ? '...' : 'Mark Done'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}