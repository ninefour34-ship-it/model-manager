import { useAuth } from '@/contexts/AuthContext'
import { Navigate } from 'react-router-dom'
import AdminDashboard from '@/components/dashboards/AdminDashboard'
import AgentDashboard from '@/components/dashboards/AgentDashboard'
import ModelDashboard from '@/components/dashboards/ModelDashboard'
import { Button } from '@/components/ui/button'

export default function Dashboard() {
  const { user, roles, loading, signOut } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Task Management System</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {user.email} ({roles.join(', ')})
            </span>
            <Button variant="outline" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {roles.includes('admin') && <AdminDashboard />}
        {roles.includes('agent') && !roles.includes('admin') && <AgentDashboard />}
        {roles.includes('model') && !roles.includes('admin') && !roles.includes('agent') && <ModelDashboard />}
        {roles.length === 0 && (
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold mb-4">No Role Assigned</h2>
            <p className="text-gray-600">
              Please contact an administrator to assign you a role.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
