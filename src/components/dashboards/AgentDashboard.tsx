import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Task, TaskAssignment, ModelStatistics, Profile } from '@/types'

export default function AgentDashboard() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [assignments, setAssignments] = useState<TaskAssignment[]>([])
  const [modelStats, setModelStats] = useState<ModelStatistics[]>([])
  const [models, setModels] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    if (!user) return

    try {
      // Fetch agent's tasks
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false })

      if (tasksError) throw tasksError

      // Fetch task assignments for agent's tasks
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('task_assignments')
        .select('*')
        .eq('agent_id', user.id)

      if (assignmentsError) throw assignmentsError

      // Fetch models who have worked with this agent
      const modelIds = [...new Set(assignmentsData?.map(a => a.model_id) || [])]
      if (modelIds.length > 0) {
        const { data: modelsData, error: modelsError } = await supabase
          .from('profiles')
          .select('*')
          .in('id', modelIds)

        if (modelsError) throw modelsError
        setModels(modelsData || [])

        // Calculate statistics for each model
        const stats = modelIds.map(modelId => {
          const modelAssignments = assignmentsData?.filter(a => a.model_id === modelId) || []
          const model = modelsData?.find(m => m.id === modelId)
          const completedAssignments = modelAssignments.filter(a => a.status === 'paid')
          const totalEarned = completedAssignments.reduce((sum, a) => {
            const task = tasksData?.find(t => t.id === a.task_id)
            return sum + (task ? Number(task.price) : 0)
          }, 0)

          return {
            model_id: modelId,
            model_name: model?.full_name || model?.email || 'Unknown',
            tasks_completed: completedAssignments.length,
            total_earned: totalEarned
          }
        })

        setModelStats(stats)
      }

      setTasks(tasksData || [])
      setAssignments(assignmentsData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    try {
      const { error } = await supabase
        .from('tasks')
        .insert({
          title,
          description,
          price: parseFloat(price),
          created_by: user.id
        })

      if (error) throw error

      setTitle('')
      setDescription('')
      setPrice('')
      setIsCreateDialogOpen(false)
      await fetchData()
    } catch (error) {
      console.error('Error creating task:', error)
      alert('Failed to create task')
    }
  }

  const markAsPaid = async (assignmentId: string) => {
    try {
      const { error } = await supabase
        .from('task_assignments')
        .update({
          status: 'paid',
          paid_at: new Date().toISOString()
        })
        .eq('id', assignmentId)

      if (error) throw error

      await fetchData()

      // Here you would trigger the Telegram notification
      // This would be done via an edge function in production
    } catch (error) {
      console.error('Error marking as paid:', error)
      alert('Failed to mark as paid')
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  const pendingPayments = assignments.filter(a => a.status === 'in_review')

  return (
    <div className="space-y-8">
      <Tabs defaultValue="models" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="models">My Models</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Model Statistics</CardTitle>
              <CardDescription>Performance of models working with you</CardDescription>
            </CardHeader>
            <CardContent>
              {modelStats.length === 0 ? (
                <p className="text-gray-500">No models have worked on your tasks yet</p>
              ) : (
                <div className="space-y-4">
                  {modelStats.map((stat) => (
                    <Card key={stat.model_id}>
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold">{stat.model_name}</div>
                            <div className="text-sm text-gray-600">
                              {stat.tasks_completed} tasks completed
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold">
                              ${stat.total_earned.toFixed(2)}
                            </div>
                            <div className="text-sm text-gray-600">Total earned</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">My Tasks</h2>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>Create Task</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Task</DialogTitle>
                  <DialogDescription>
                    Create a new task for models to work on
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={createTask} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price ($)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">Create Task</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {tasks.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-500 text-center">
                    No tasks created yet. Create your first task to get started!
                  </p>
                </CardContent>
              </Card>
            ) : (
              tasks.map((task) => {
                const taskAssignments = assignments.filter(a => a.task_id === task.id)
                return (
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
                            {taskAssignments.length} assignment(s)
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                )
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment Queue</CardTitle>
              <CardDescription>Tasks awaiting payment approval</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingPayments.length === 0 ? (
                <p className="text-gray-500">No pending payments</p>
              ) : (
                <div className="space-y-4">
                  {pendingPayments.map((assignment) => {
                    const task = tasks.find(t => t.id === assignment.task_id)
                    const model = models.find(m => m.id === assignment.model_id)

                    return (
                      <Card key={assignment.id}>
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-semibold">{task?.title}</div>
                              <div className="text-sm text-gray-600">
                                Model: {model?.full_name || model?.email}
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-lg font-bold">${task?.price}</div>
                              <Button onClick={() => markAsPaid(assignment.id)}>
                                Mark as Paid
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
