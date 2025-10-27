import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Profile, Task, TaskAssignment, UserRole } from '@/types'

export default function AdminDashboard() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [assignments, setAssignments] = useState<TaskAssignment[]>([])
  const [userRoles, setUserRoles] = useState<Map<string, UserRole[]>>(new Map())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch all profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (profilesError) throw profilesError

      // Fetch all user roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('*')

      if (rolesError) throw rolesError

      // Map user roles
      const rolesMap = new Map<string, UserRole[]>()
      rolesData?.forEach(role => {
        const existing = rolesMap.get(role.user_id) || []
        rolesMap.set(role.user_id, [...existing, role.role as UserRole])
      })

      // Fetch all tasks
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (tasksError) throw tasksError

      // Fetch all assignments
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('task_assignments')
        .select('*')

      if (assignmentsError) throw assignmentsError

      setProfiles(profilesData || [])
      setUserRoles(rolesMap)
      setTasks(tasksData || [])
      setAssignments(assignmentsData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleRole = async (userId: string, role: UserRole) => {
    const currentRoles = userRoles.get(userId) || []
    const hasRole = currentRoles.includes(role)

    try {
      if (hasRole) {
        // Remove role
        const { error } = await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', userId)
          .eq('role', role)

        if (error) throw error
      } else {
        // Add role
        const { error } = await supabase
          .from('user_roles')
          .insert({
            user_id: userId,
            role
          })

        if (error) throw error
      }

      await fetchData()
    } catch (error) {
      console.error('Error toggling role:', error)
      alert('Failed to update role')
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  const totalPayments = assignments
    .filter(a => a.status === 'paid')
    .reduce((sum, a) => {
      const task = tasks.find(t => t.id === a.task_id)
      return sum + (task ? Number(task.price) : 0)
    }, 0)

  return (
    <div className="space-y-8">
      <Tabs defaultValue="stats" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value="stats" className="space-y-4">
          <div className="grid md:grid-cols-4 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{profiles.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{tasks.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{assignments.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">${totalPayments.toFixed(2)}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest task assignments and completions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {assignments.slice(0, 10).map((assignment) => {
                  const task = tasks.find(t => t.id === assignment.task_id)
                  const model = profiles.find(p => p.id === assignment.model_id)
                  const agent = profiles.find(p => p.id === assignment.agent_id)

                  return (
                    <div key={assignment.id} className="flex justify-between items-center border-b pb-2">
                      <div>
                        <div className="font-semibold">{task?.title}</div>
                        <div className="text-sm text-gray-600">
                          Model: {model?.full_name || model?.email} |
                          Agent: {agent?.full_name || agent?.email}
                        </div>
                      </div>
                      <div className="text-sm">
                        <span className={`px-2 py-1 rounded ${
                          assignment.status === 'paid' ? 'bg-green-100 text-green-800' :
                          assignment.status === 'in_review' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {assignment.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Manage user roles and permissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profiles.map((profile) => {
                  const roles = userRoles.get(profile.id) || []
                  return (
                    <Card key={profile.id}>
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold">
                              {profile.full_name || profile.email}
                            </div>
                            <div className="text-sm text-gray-600">{profile.email}</div>
                            {profile.telegram_handle && (
                              <div className="text-sm text-gray-600">
                                Telegram: {profile.telegram_handle}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {(['admin', 'agent', 'model'] as UserRole[]).map((role) => (
                              <Button
                                key={role}
                                variant={roles.includes(role) ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => toggleRole(profile.id, role)}
                              >
                                {role}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Tasks</CardTitle>
              <CardDescription>Overview of all tasks in the system</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tasks.map((task) => {
                  const creator = profiles.find(p => p.id === task.created_by)
                  const taskAssignments = assignments.filter(a => a.task_id === task.id)

                  return (
                    <Card key={task.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{task.title}</CardTitle>
                            <CardDescription>{task.description}</CardDescription>
                            <div className="text-sm text-gray-600 mt-2">
                              Created by: {creator?.full_name || creator?.email}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold">${task.price}</div>
                            <div className="text-sm text-gray-600">
                              {taskAssignments.length} assignment(s)
                            </div>
                            <div className="text-sm text-gray-600">
                              {taskAssignments.filter(a => a.status === 'paid').length} completed
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
