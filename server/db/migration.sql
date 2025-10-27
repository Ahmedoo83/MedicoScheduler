-- Physician Scheduling System - Supabase Migration Script
-- Run this in Supabase SQL Editor to create all necessary tables

-- Drop existing tables if they exist (for development only)
DROP TABLE IF EXISTS user_preferences CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS schedule_approvals CASCADE;
DROP TABLE IF EXISTS leave_requests CASCADE;
DROP TABLE IF EXISTS swap_requests CASCADE;
DROP TABLE IF EXISTS academic_activities CASCADE;
DROP TABLE IF EXISTS shift_assignments CASCADE;
DROP TABLE IF EXISTS schedules CASCADE;
DROP TABLE IF EXISTS soft_constraints CASCADE;
DROP TABLE IF EXISTS shift_templates CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS academic_years CASCADE;
DROP TABLE IF EXISTS units CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

-- Drop enums if they exist
DROP TYPE IF EXISTS notification_type CASCADE;
DROP TYPE IF EXISTS constraint_priority CASCADE;
DROP TYPE IF EXISTS shift_type CASCADE;
DROP TYPE IF EXISTS swap_status CASCADE;
DROP TYPE IF EXISTS leave_status CASCADE;
DROP TYPE IF EXISTS schedule_status CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- Create enums
CREATE TYPE user_role AS ENUM (
  'admin_staff',
  'chief_resident',
  'unit_head',
  'program_director',
  'department_head',
  'academic_coordinator',
  'attending_physician',
  'resident',
  'medical_student'
);

CREATE TYPE schedule_status AS ENUM (
  'draft',
  'submitted',
  'unit_approved',
  'coordinator_approved',
  'final_approved',
  'rejected',
  'published'
);

CREATE TYPE leave_status AS ENUM (
  'proposed',
  'approved',
  'rejected'
);

CREATE TYPE swap_status AS ENUM (
  'pending',
  'approved',
  'rejected'
);

CREATE TYPE shift_type AS ENUM (
  'clinical',
  'academic',
  'on_call',
  'leave'
);

CREATE TYPE constraint_priority AS ENUM (
  'high',
  'medium',
  'low'
);

CREATE TYPE notification_type AS ENUM (
  'schedule_published',
  'schedule_approved',
  'swap_request',
  'swap_approved',
  'shift_reminder',
  'approval_required',
  'leave_approved'
);

-- Create tables
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  department_id UUID REFERENCES departments(id),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE academic_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role user_role NOT NULL,
  department_id UUID REFERENCES departments(id),
  unit_id UUID REFERENCES units(id),
  academic_year_id UUID REFERENCES academic_years(id),
  is_active BOOLEAN DEFAULT true,
  supabase_user_id TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE shift_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  type shift_type NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#1976d2',
  requires_approval_for_swap BOOLEAN DEFAULT true,
  staffing_requirements JSONB,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE soft_constraints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  rule_type TEXT NOT NULL,
  value INTEGER NOT NULL,
  priority constraint_priority NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  status schedule_status DEFAULT 'draft',
  created_by UUID REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID REFERENCES schedules(id) NOT NULL,
  shift_template_id UUID REFERENCES shift_templates(id),
  user_id UUID REFERENCES users(id),
  start_date_time TIMESTAMPTZ NOT NULL,
  end_date_time TIMESTAMPTZ NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE academic_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  start_date_time TIMESTAMPTZ NOT NULL,
  end_date_time TIMESTAMPTZ NOT NULL,
  supervisor_id UUID REFERENCES users(id),
  requires_supervisor_approval BOOLEAN DEFAULT false,
  supervisor_approved BOOLEAN,
  participants JSONB,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE schedule_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID REFERENCES schedules(id) NOT NULL,
  approver_role user_role NOT NULL,
  approver_id UUID REFERENCES users(id),
  approved BOOLEAN,
  reason TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE swap_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES users(id) NOT NULL,
  shift_assignment_id UUID REFERENCES shift_assignments(id) NOT NULL,
  target_user_id UUID REFERENCES users(id),
  status swap_status DEFAULT 'pending',
  reason TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  status leave_status DEFAULT 'proposed',
  reason TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  previous_value JSONB,
  new_value JSONB,
  reason TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  related_entity_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL UNIQUE,
  shift_reminders BOOLEAN DEFAULT true,
  reminder_timing INTEGER DEFAULT 60,
  email_notifications BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_supabase_id ON users(supabase_user_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_shift_assignments_schedule ON shift_assignments(schedule_id);
CREATE INDEX idx_shift_assignments_user ON shift_assignments(user_id);
CREATE INDEX idx_swap_requests_requester ON swap_requests(requester_id);
CREATE INDEX idx_swap_requests_target ON swap_requests(target_user_id);
CREATE INDEX idx_leave_requests_user ON leave_requests(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE shift_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE soft_constraints ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE shift_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE swap_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (simplified for MVP - can be refined based on requirements)
-- For now, allow service role to access everything
CREATE POLICY "Service role can do everything" ON departments FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON units FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON academic_years FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON users FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON shift_templates FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON soft_constraints FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON schedules FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON shift_assignments FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON academic_activities FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON schedule_approvals FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON swap_requests FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON leave_requests FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON audit_logs FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON notifications FOR ALL USING (true);
CREATE POLICY "Service role can do everything" ON user_preferences FOR ALL USING (true);
