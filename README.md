# Task Management System

A comprehensive task management system with three user roles: Models (task executors), Agents (task creators), and Admins (system managers).

## Features

### For Models
- View available tasks
- Lock and work on tasks
- Track earnings and completed tasks
- View task status (in progress, in review, paid)

### For Agents
- Create tasks with title, description, and pricing
- Assign tasks to models
- Track model performance and statistics
- Manage payment queue
- Receive Telegram notifications for payments

### For Admins
- View system-wide statistics
- Manage user roles
- Monitor all tasks and assignments
- Full system oversight

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router
- **Forms**: React Hook Form + Zod

## Setup Instructions

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Supabase Setup

#### Create a new Supabase project
1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Copy your project URL and anon key

#### Run Database Migrations
1. Install Supabase CLI:
\`\`\`bash
npm install -g supabase
\`\`\`

2. Link your project:
\`\`\`bash
supabase link --project-ref your-project-ref
\`\`\`

3. Run migrations:
\`\`\`bash
supabase db push
\`\`\`

Or manually execute the SQL files in \`supabase/migrations/\` in your Supabase dashboard:
- \`001_initial_schema.sql\`
- \`002_rls_policies.sql\`

#### Configure Authentication
In your Supabase dashboard:
1. Go to Authentication > Settings
2. Enable Email provider
3. Disable "Confirm email" for development (or configure email service for production)

### 3. Environment Variables

Create a \`.env\` file in the root directory:

\`\`\`env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
\`\`\`

### 4. Deploy Edge Function (Optional)

For Telegram notifications:

1. Create a Telegram bot using [@BotFather](https://t.me/botfather)
2. Get your bot token
3. Deploy the edge function:

\`\`\`bash
supabase functions deploy send-telegram-notification
\`\`\`

4. Set environment variables in Supabase dashboard:
\`\`\`bash
supabase secrets set TELEGRAM_BOT_TOKEN=your_telegram_bot_token
\`\`\`

### 5. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Visit \`http://localhost:5173\` to see the application.

## Database Schema

### Tables

#### profiles
- User information
- Links to auth.users
- Includes telegram_handle for agents

#### user_roles
- Role management (admin, agent, model)
- Separated for security
- Users can have multiple roles

#### tasks
- Task information (title, description, price)
- Created by agents
- Tracked with timestamps

#### task_assignments
- Links tasks to models
- Tracks status: not_started, in_review, paid
- Records unlocked_at and paid_at timestamps

## User Workflow

1. **User Registration**
   - User signs up with email/password
   - Profile automatically created
   - Admin assigns role(s)

2. **Agent Creates Task**
   - Agent creates task with pricing
   - Task appears in available tasks

3. **Model Unlocks Task**
   - Model views available tasks
   - Unlocks task to work on it
   - Status set to "not_started"

4. **Task Completion**
   - Model completes task
   - Status changes to "in_review"

5. **Payment Processing**
   - Agent reviews and marks as paid
   - Status changes to "paid"
   - Telegram notification sent (if configured)

## Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Supabase Auth for authentication
- Secure password handling
- API keys managed via environment variables

## Development

### Project Structure

\`\`\`
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   └── dashboards/      # Role-specific dashboards
├── contexts/            # React contexts (Auth)
├── hooks/              # Custom hooks
├── lib/                # Utilities and Supabase client
├── pages/              # Page components
├── types/              # TypeScript types
└── App.tsx             # Main app component

supabase/
├── migrations/         # Database migrations
└── functions/          # Edge functions
\`\`\`

### Available Scripts

- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm run preview\` - Preview production build
- \`npm run lint\` - Run ESLint

## Deployment

### Frontend
Deploy to any static hosting service:
- Vercel
- Netlify
- Cloudflare Pages

### Database & Backend
Already deployed on Supabase!

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License

## Support

For issues and questions, please open an issue on GitHub.
