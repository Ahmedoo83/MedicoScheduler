# Physician & Resident Scheduling System

## Project Overview
Web-based scheduling application for academic medical settings that automates physician and resident scheduling while ensuring ACGME duty-hour compliance. Built with React, Express, TypeScript, and Supabase (PostgreSQL + Auth).

## Tech Stack
- **Frontend**: React 18, TypeScript, Wouter (routing), TanStack Query, shadcn/ui, Tailwind CSS
- **Backend**: Express, TypeScript, Supabase (PostgreSQL + Auth)
- **Build**: Vite
- **UI Libraries**: react-big-calendar, recharts, react-hook-form, zod
- **Auth**: Supabase Auth with email/password

## Key Features

### User Roles (9 Total)
1. **Admin Staff** - System administration, user management, bulk CSV upload
2. **Chief Resident** - Auto-propose schedules, manual editing, submit for approval
3. **Unit Head** - First-level schedule approval
4. **Academic Year Coordinator** - Academic activity management, schedule approval
5. **Department Head** - Final schedule approval
6. **Program Director** - Oversight and review
7. **Attending Physician** - View schedules, request swaps
8. **Resident** - View schedules, request swaps/leave
9. **Medical Student** - View schedules, basic scheduling

### Core Functionality
- **Auto-Scheduling**: Round-robin algorithm with ACGME compliance validation
- **ACGME Compliance**: Enforces 80h/week, 24h max shift, 8h min off, 1 day/week off
- **Multi-Stage Approval**: Chief Resident → Unit Head + Academic Coordinator → Department Head
- **Shift Swaps**: Configurable approval requirements per shift type
- **Leave Requests**: Full leave management with approval workflow
- **Academic Activities**: Separate scheduling for teaching/research with conflict detection
- **Fairness Dashboard**: Compare workload metrics by role (weekend shifts, night shifts, total hours)
- **Notifications**: In-app notifications for schedule changes, swaps, approvals
- **Audit Logs**: Complete audit trail of all actions

## Project Structure

```
├── client/src/
│   ├── components/
│   │   ├── auth/           # Login, Register
│   │   ├── layout/         # AppSidebar, Header, ThemeToggle
│   │   └── ui/             # shadcn components
│   ├── contexts/
│   │   └── AuthContext.tsx # Supabase authentication
│   ├── pages/
│   │   ├── Dashboard.tsx           # Role-based dashboard
│   │   ├── UserManagement.tsx      # Bulk upload, CRUD
│   │   ├── ShiftTemplates.tsx      # Shift configuration
│   │   ├── Constraints.tsx         # Soft constraints editor
│   │   ├── Scheduling.tsx          # Calendar with drag-drop
│   │   ├── Approvals.tsx           # Approval workflows
│   │   ├── Swaps.tsx               # Shift swap requests
│   │   ├── Leave.tsx               # Leave requests
│   │   ├── FairnessDashboard.tsx   # Workload fairness
│   │   ├── AcademicActivities.tsx  # Academic scheduling
│   │   └── Notifications.tsx       # Notification center
│   └── lib/
│       └── queryClient.ts  # TanStack Query setup
├── server/
│   ├── db/
│   │   └── migration.sql   # Supabase schema
│   ├── utils/
│   │   ├── acgme-compliance.ts  # Duty-hour validation
│   │   └── scheduler.ts         # Round-robin algorithm
│   ├── routes.ts           # All API endpoints
│   ├── storage.ts          # Supabase storage layer
│   └── supabase.ts         # Supabase admin client
└── shared/
    └── schema.ts           # Shared types & Zod schemas
```

## Database Schema

### Core Tables
- **users** - User profiles with roles, departments, units
- **departments** - Medical departments
- **units** - Sub-units within departments
- **academic_years** - Academic year definitions
- **shift_templates** - Reusable shift definitions with color coding
- **schedules** - Schedule containers with approval status
- **shift_assignments** - Individual shift assignments
- **academic_activities** - Teaching/research activities
- **soft_constraints** - Customizable scheduling rules
- **swap_requests** - Shift swap workflow
- **leave_requests** - Time off requests
- **schedule_approvals** - Multi-stage approval tracking
- **notifications** - In-app notifications
- **audit_logs** - Complete audit trail
- **user_preferences** - Notification preferences

## Environment Variables Required
```
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
SESSION_SECRET=<random-secret>
```

## Setup Instructions

### 1. Database Setup
Run the migration script in Supabase SQL Editor:
```bash
# Copy contents of server/db/migration.sql into Supabase SQL Editor
```

### 2. Environment Variables
Ensure all required secrets are configured in Replit Secrets.

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Application
```bash
npm run dev
```

The application will be available at the Replit URL.

## API Endpoints

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Deactivate user
- `POST /api/users/bulk-upload` - CSV bulk upload
- `GET /api/users/profile/:supabaseUserId` - Get user by Supabase ID

### Shift Templates
- `GET /api/shift-templates` - List templates
- `POST /api/shift-templates` - Create template
- `PATCH /api/shift-templates/:id` - Update template
- `DELETE /api/shift-templates/:id` - Delete template

### Schedules
- `GET /api/schedules` - List schedules
- `POST /api/schedules` - Create schedule
- `GET /api/schedules/:id` - Get schedule
- `POST /api/schedules/:id/auto-propose` - Auto-generate assignments

### Shift Assignments
- `GET /api/shift-assignments/:scheduleId` - List assignments
- `POST /api/shift-assignments` - Create assignment
- `DELETE /api/shift-assignments/:id` - Delete assignment

### Approvals
- `GET /api/approvals/pending` - List pending approvals
- `POST /api/approvals/:scheduleId/approve` - Approve schedule
- `POST /api/approvals/:scheduleId/reject` - Reject schedule

### Swap Requests
- `GET /api/swap-requests/my-requests` - User's swap requests
- `GET /api/swap-requests/incoming` - Incoming swap requests
- `POST /api/swap-requests` - Create swap request
- `PATCH /api/swap-requests/:id` - Update swap status

### Leave Requests
- `GET /api/leave-requests` - List leave requests
- `POST /api/leave-requests` - Create leave request

### Notifications
- `GET /api/notifications` - List notifications
- `PATCH /api/notifications/:id/read` - Mark as read
- `POST /api/notifications/mark-all-read` - Mark all as read

### Other
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
- `GET /api/units` - List units
- `POST /api/units` - Create unit
- `GET /api/soft-constraints` - List constraints
- `POST /api/soft-constraints` - Create constraint
- `GET /api/academic-activities` - List activities
- `POST /api/academic-activities` - Create activity

## Design System
- **Typography**: Roboto font family
- **Colors**: Material Design medical palette with shift type indicators
- **Spacing**: Consistent spacing scale (small: 16px, medium: 24px, large: 32px)
- **Components**: shadcn/ui with custom medical theme

## ACGME Compliance Rules
1. **80-Hour Work Week**: Maximum 80 hours averaged over 4 weeks
2. **24-Hour Continuous Duty**: Maximum 24 hours + 4 hours for transitions
3. **Minimum Rest**: At least 8 hours off between scheduled shifts
4. **One Day Off**: Minimum one 24-hour period free every 7 days

## Recent Changes
- 2025-10-27: Initial MVP implementation complete
  - Full schema with all 15 tables
  - Complete frontend with 11 pages
  - Comprehensive backend with 30+ API endpoints
  - ACGME compliance validation
  - Round-robin auto-scheduling algorithm
  - Multi-stage approval workflow
  - Notification system

## Known Limitations (MVP)
- Email notifications not yet implemented (in-app only)
- iCal feed generation not implemented
- RLS policies are permissive (service role access only)
- Fairness calculations are basic
- Holiday detection uses placeholder logic
- Swap approval logic is simplified

## Future Enhancements
- Email notifications with Nodemailer
- iCal/calendar feed export
- Granular RLS policies for user roles
- Advanced fairness algorithms
- Holiday calendar configuration
- Mobile-responsive improvements
- Real-time updates with Supabase subscriptions
- Advanced scheduling constraints
- Reporting and analytics
