export type UserRole = 'admin' | 'agent' | 'model'

export type TaskStatus = 'not_started' | 'in_review' | 'paid'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  telegram_handle: string | null
  created_at: string
  updated_at: string
}

export interface UserRoleRecord {
  id: string
  user_id: string
  role: UserRole
  created_at: string
}

export interface Task {
  id: string
  title: string
  description: string
  price: number
  created_by: string
  created_at: string
  updated_at: string
}

export interface TaskAssignment {
  id: string
  task_id: string
  model_id: string
  agent_id: string
  status: TaskStatus
  unlocked_at: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface TaskWithAssignment extends Task {
  assignment?: TaskAssignment
  creator?: Profile
}

export interface ModelStatistics {
  model_id: string
  model_name: string
  tasks_completed: number
  total_earned: number
}
