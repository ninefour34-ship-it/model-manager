export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          telegram_handle: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          telegram_handle?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          telegram_handle?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: 'admin' | 'agent' | 'model'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: 'admin' | 'agent' | 'model'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: 'admin' | 'agent' | 'model'
          created_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          title: string
          description: string
          price: number
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          price: number
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          price?: number
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      task_assignments: {
        Row: {
          id: string
          task_id: string
          model_id: string
          agent_id: string
          status: 'not_started' | 'in_review' | 'paid'
          unlocked_at: string | null
          paid_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          task_id: string
          model_id: string
          agent_id: string
          status?: 'not_started' | 'in_review' | 'paid'
          unlocked_at?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          model_id?: string
          agent_id?: string
          status?: 'not_started' | 'in_review' | 'paid'
          unlocked_at?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Functions: {
      has_role: {
        Args: {
          user_id: string
          role_name: string
        }
        Returns: boolean
      }
      get_user_roles: {
        Args: {
          user_id: string
        }
        Returns: {
          role: string
        }[]
      }
    }
  }
}
