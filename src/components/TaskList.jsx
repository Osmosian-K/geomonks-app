import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function TaskList({ session, onPointsUpdate }) {
  const [tasks, setTasks] = useState([])
  const [completedIds, setCompletedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(null)

  useEffect(() => {
    fetchTasksAndCompleted()
  }, [session])

  const fetchTasksAndCompleted = async () => {
    // Get all tasks
    const { data: allTasks } = await supabase
      .from('tasks')
      .select('*')
      .eq('campaign_name', 'Fura Gems')

    // Get tasks this user already completed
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

    // Mark task as completed
    await supabase.from('user_tasks').insert({
      user_id: session.user.id,
      task_id: task.id
    })

    // Add points to user profile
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
    <p style={{ color: '#888', textAlign: 'center' }}>Loading tasks...</p>
  )

  return (
    <div>
      {tasks.map(task => {
        const isCompleted = completedIds.includes(task.id)
        return (
          <div key={task.id} style={{
            background: isCompleted ? '#0f1a0f' : '#1a1d27',
            border: `1px solid ${isCompleted ? '#2a5c2a' : '#2e3140'}`,
            borderRadius: '10px',
            padding: '20px',
            marginBottom: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <span style={{ fontSize: '16px' }}>{isCompleted ? '✅' : '📌'}</span>
                <h4 style={{ margin: 0, color: isCompleted ? '#4caf50' : '#fff' }}>
                  {task.title}
                </h4>
              </div>
              <p style={{ margin: 0, color: '#888', fontSize: '13px', lineHeight: '1.5' }}>
                {task.description}
              </p>
            </div>
            <div style={{ textAlign: 'center', minWidth: '90px' }}>
              <div style={{ color: '#f0a500', fontWeight: 'bold', marginBottom: '8px' }}>
                +{task.points_reward} pts
              </div>
              {isCompleted ? (
                <div style={{
                  color: '#4caf50', fontSize: '13px', fontWeight: 'bold'
                }}>
                  Done!
                </div>
              ) : (
                <button
                  onClick={() => completeTask(task)}
                  disabled={submitting === task.id}
                  style={{
                    background: '#7c6af7', border: 'none', color: '#fff',
                    padding: '8px 16px', borderRadius: '8px',
                    cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
                  }}
                >
                  {submitting === task.id ? '...' : 'Mark Done'}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}