import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 text-gray-900">
            Task Management System
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Efficient task management for Agents, Models, and Admins
          </p>
          <Link to="/auth">
            <Button size="lg" className="text-lg px-8 py-6">
              Get Started
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">For Models</CardTitle>
              <CardDescription>Execute tasks and earn rewards</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-gray-600">
                <li>View available tasks</li>
                <li>Lock tasks to work on them</li>
                <li>Get paid when completed</li>
                <li>Track your earnings</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">For Agents</CardTitle>
              <CardDescription>Create and manage tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-gray-600">
                <li>Create tasks with pricing</li>
                <li>Assign tasks to models</li>
                <li>Track model performance</li>
                <li>Manage payments</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">For Admins</CardTitle>
              <CardDescription>Oversee the entire system</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-gray-600">
                <li>View system statistics</li>
                <li>Manage user roles</li>
                <li>Monitor all tasks</li>
                <li>Full system control</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
