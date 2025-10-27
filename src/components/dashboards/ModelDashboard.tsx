import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TaskWithAssignment } from '@/types'

export default function ModelDashboard() {
  const { user } = useAuth()
  const [availableTasks, setAvailableTasks] = useState<TaskWithAssignment[]>([])
  const [myTasks, setMyTasks] = useState<TaskWithAssignment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    if (!user) return

    try {
      // Fetch all tasks
      const { data: tasks, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (tasksError) throw tasksError

      // Fetch task assignments for this model
      const { data: assignments, error: assignmentsError } = await supabase
        .from('task_assignments')
        .select('*')
        .eq('model_id', user.id)

      if (assignmentsError) throw assignmentsError

      // Separate available tasks and my tasks
      const myTaskIds = new Set(assignments?.map(a => a.task_id) || [])
      const available = tasks?.filter(t => !myTaskIds.has(t.id)) || []
      const mine = tasks?.filter(t => myTaskIds.has(t.id)).map(task => ({
        ...task,
        assignment: assignments?.find(a => a.task_id === task.id)
      })) || []

      setAvailableTasks(available)
      setMyTasks(mine)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const unlockTask = async (taskId: string) => {
    if (!user) return

    try {
      // Get the task creator (agent)
      const { data: task, error: taskError } = await supabase
        .from('tasks')
        .select('created_by')
        .eq('id', taskId)
        .single()

      if (taskError) throw taskError

      // Create task assignment
      const { error } = await supabase
        .from('task_assignments')
        .insert({
          task_id: taskId,
          model_id: user.id,
          agent_id: task.created_by,
          status: 'not_started',
          unlocked_at: new Date().toISOString()
        })

      if (error) throw error

      await fetchTasks()
    } catch (error) {
      console.error('Error unlocking task:', error)
      alert('Failed to unlock task')
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  const totalEarnings = myTasks
    .filter(t => t.assignment?.status === 'paid')
    .reduce((sum, t) => sum + Number(t.price), 0)

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>My Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-bold">{myTasks.length}</div>
              <div className="text-sm text-gray-600">Total Tasks</div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {myTasks.filter(t => t.assignment?.status === 'paid').length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold">${totalEarnings.toFixed(2)}</div>
              <div className="text-sm text-gray-600">Total Earned</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Tasks</CardTitle>
          <CardDescription>Tasks you are currently working on</CardDescription>
        </CardHeader>
        <CardContent>
          {myTasks.length === 0 ? (
            <p className="text-gray-500">No tasks assigned yet</p>
          ) : (
            <div className="space-y-4">
              {myTasks.map((task) => (
                <Card key={task.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{task.title}</CardTitle>
                        <CardDescription>{task.description}</CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">${task.price}</div>
                        <div className="text-sm text-gray-600">
                          {task.assignment?.status === 'not_started' && 'In Progress'}
                          {task.assignment?.status === 'in_review' && 'In Review'}
                          {task.assignment?.status === 'paid' && 'Paid'}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Available Tasks</CardTitle>
          <CardDescription>Tasks you can unlock and work on</CardDescription>
        </CardHeader>
        <CardContent>
          {availableTasks.length === 0 ? (
            <p className="text-gray-500">No available tasks at the moment</p>
          ) : (
            <div className="space-y-4">
              {availableTasks.map((task) => (
                <Card key={task.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{task.title}</CardTitle>
                        <CardDescription>{task.description}</CardDescription>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-lg font-bold">${task.price}</div>
                        </div>
                        <Button onClick={() => unlockTask(task.id)}>
                          Unlock Task
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
