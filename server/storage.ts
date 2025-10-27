import { supabaseAdmin } from './supabase';
import type {
  User, InsertUser, Department, InsertDepartment, Unit, InsertUnit,
  ShiftTemplate, InsertShiftTemplate, Schedule, InsertSchedule,
  ShiftAssignment, InsertShiftAssignment, SoftConstraint, InsertSoftConstraint,
  SwapRequest, InsertSwapRequest, LeaveRequest, InsertLeaveRequest,
  AcademicActivity, InsertAcademicActivity, ScheduleApproval, InsertScheduleApproval,
  Notification, InsertNotification, AuditLog, InsertAuditLog,
  UserPreferences, InsertUserPreferences, AcademicYear, InsertAcademicYear
} from '@shared/schema';

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  getUserBySupabaseId(supabaseUserId: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  listUsers(): Promise<User[]>;
  deactivateUser(id: string): Promise<void>;

  // Departments & Units
  createDepartment(dept: InsertDepartment): Promise<Department>;
  listDepartments(): Promise<Department[]>;
  createUnit(unit: InsertUnit): Promise<Unit>;
  listUnits(): Promise<Unit[]>;

  // Academic Years
  createAcademicYear(year: InsertAcademicYear): Promise<AcademicYear>;
  listAcademicYears(): Promise<AcademicYear[]>;

  // Shift Templates
  createShiftTemplate(template: InsertShiftTemplate): Promise<ShiftTemplate>;
  updateShiftTemplate(id: string, template: Partial<InsertShiftTemplate>): Promise<ShiftTemplate>;
  listShiftTemplates(): Promise<ShiftTemplate[]>;
  getShiftTemplate(id: string): Promise<ShiftTemplate | null>;
  deleteShiftTemplate(id: string): Promise<void>;

  // Schedules
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule>;
  getSchedule(id: string): Promise<Schedule | null>;
  listSchedules(): Promise<Schedule[]>;

  // Shift Assignments
  createShiftAssignment(assignment: InsertShiftAssignment): Promise<ShiftAssignment>;
  listShiftAssignments(scheduleId: string): Promise<ShiftAssignment[]>;
  deleteShiftAssignment(id: string): Promise<void>;

  // Academic Activities
  createAcademicActivity(activity: InsertAcademicActivity): Promise<AcademicActivity>;
  listAcademicActivities(): Promise<AcademicActivity[]>;

  // Soft Constraints
  createSoftConstraint(constraint: InsertSoftConstraint): Promise<SoftConstraint>;
  updateSoftConstraint(id: string, constraint: Partial<InsertSoftConstraint>): Promise<SoftConstraint>;
  listSoftConstraints(): Promise<SoftConstraint[]>;
  deleteConstraint(id: string): Promise<void>;

  // Swap Requests
  createSwapRequest(swap: InsertSwapRequest): Promise<SwapRequest>;
  updateSwapRequest(id: string, swap: Partial<InsertSwapRequest>): Promise<SwapRequest>;
  listSwapRequestsByUser(userId: string): Promise<SwapRequest[]>;
  listIncomingSwapRequests(userId: string): Promise<SwapRequest[]>;

  // Leave Requests
  createLeaveRequest(leave: InsertLeaveRequest): Promise<LeaveRequest>;
  updateLeaveRequest(id: string, leave: Partial<InsertLeaveRequest>): Promise<LeaveRequest>;
  listLeaveRequests(userId: string): Promise<LeaveRequest[]>;
  getApprovedLeave(userId: string): Promise<LeaveRequest[]>;

  // Approvals
  createScheduleApproval(approval: InsertScheduleApproval): Promise<ScheduleApproval>;
  listPendingApprovals(role: string): Promise<Schedule[]>;
  updateScheduleApproval(id: string, approved: boolean, reason?: string): Promise<ScheduleApproval>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  listNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;

  // Audit Logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  listAuditLogs(): Promise<AuditLog[]>;

  // User Preferences
  getUserPreferences(userId: string): Promise<UserPreferences | null>;
  upsertUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences>;
}

export class SupabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | null> {
    const { data, error } = await supabaseAdmin.from('users').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabaseAdmin.from('users').select('*').eq('email', email).single();
    if (error) return null;
    return data;
  }

  async getUserBySupabaseId(supabaseUserId: string): Promise<User | null> {
    const { data, error } = await supabaseAdmin.from('users').select('*').eq('supabase_user_id', supabaseUserId).single();
    if (error) return null;
    return data;
  }

  async createUser(user: InsertUser): Promise<User> {
    const { data, error } = await supabaseAdmin.from('users').insert(user).select().single();
    if (error) throw error;
    return data;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User> {
    const { data, error } = await supabaseAdmin.from('users').update(user).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async listUsers(): Promise<User[]> {
    const { data, error } = await supabaseAdmin.from('users').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async deactivateUser(id: string): Promise<void> {
    const { error } = await supabaseAdmin.from('users').update({ is_active: false }).eq('id', id);
    if (error) throw error;
  }

  // Departments & Units
  async createDepartment(dept: InsertDepartment): Promise<Department> {
    const { data, error } = await supabaseAdmin.from('departments').insert(dept).select().single();
    if (error) throw error;
    return data;
  }

  async listDepartments(): Promise<Department[]> {
    const { data, error } = await supabaseAdmin.from('departments').select('*');
    if (error) throw error;
    return data;
  }

  async createUnit(unit: InsertUnit): Promise<Unit> {
    const { data, error } = await supabaseAdmin.from('units').insert(unit).select().single();
    if (error) throw error;
    return data;
  }

  async listUnits(): Promise<Unit[]> {
    const { data, error } = await supabaseAdmin.from('units').select('*');
    if (error) throw error;
    return data;
  }

  // Academic Years
  async createAcademicYear(year: InsertAcademicYear): Promise<AcademicYear> {
    const { data, error } = await supabaseAdmin.from('academic_years').insert(year).select().single();
    if (error) throw error;
    return data;
  }

  async listAcademicYears(): Promise<AcademicYear[]> {
    const { data, error } = await supabaseAdmin.from('academic_years').select('*');
    if (error) throw error;
    return data;
  }

  // Shift Templates
  async createShiftTemplate(template: InsertShiftTemplate): Promise<ShiftTemplate> {
    const { data, error } = await supabaseAdmin.from('shift_templates').insert(template).select().single();
    if (error) throw error;
    return data;
  }

  async updateShiftTemplate(id: string, template: Partial<InsertShiftTemplate>): Promise<ShiftTemplate> {
    const { data, error } = await supabaseAdmin.from('shift_templates').update(template).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async listShiftTemplates(): Promise<ShiftTemplate[]> {
    const { data, error} = await supabaseAdmin.from('shift_templates').select('*');
    if (error) throw error;
    return data;
  }

  async getShiftTemplate(id: string): Promise<ShiftTemplate | null> {
    const { data, error } = await supabaseAdmin.from('shift_templates').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }

  async deleteShiftTemplate(id: string): Promise<void> {
    const { error } = await supabaseAdmin.from('shift_templates').delete().eq('id', id);
    if (error) throw error;
  }

  // Schedules
  async createSchedule(schedule: InsertSchedule): Promise<Schedule> {
    const { data, error } = await supabaseAdmin.from('schedules').insert(schedule).select().single();
    if (error) throw error;
    return data;
  }

  async updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule> {
    const { data, error } = await supabaseAdmin.from('schedules').update(schedule).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async getSchedule(id: string): Promise<Schedule | null> {
    const { data, error } = await supabaseAdmin.from('schedules').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }

  async listSchedules(): Promise<Schedule[]> {
    const { data, error } = await supabaseAdmin.from('schedules').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  // Shift Assignments
  async createShiftAssignment(assignment: InsertShiftAssignment): Promise<ShiftAssignment> {
    const { data, error } = await supabaseAdmin.from('shift_assignments').insert(assignment).select().single();
    if (error) throw error;
    return data;
  }

  async listShiftAssignments(scheduleId: string): Promise<ShiftAssignment[]> {
    const { data, error } = await supabaseAdmin.from('shift_assignments').select('*').eq('schedule_id', scheduleId);
    if (error) throw error;
    return data;
  }

  async deleteShiftAssignment(id: string): Promise<void> {
    const { error } = await supabaseAdmin.from('shift_assignments').delete().eq('id', id);
    if (error) throw error;
  }

  // Academic Activities
  async createAcademicActivity(activity: InsertAcademicActivity): Promise<AcademicActivity> {
    const { data, error } = await supabaseAdmin.from('academic_activities').insert(activity).select().single();
    if (error) throw error;
    return data;
  }

  async listAcademicActivities(): Promise<AcademicActivity[]> {
    const { data, error } = await supabaseAdmin.from('academic_activities').select('*');
    if (error) throw error;
    return data;
  }

  // Soft Constraints
  async createSoftConstraint(constraint: InsertSoftConstraint): Promise<SoftConstraint> {
    const { data, error } = await supabaseAdmin.from('soft_constraints').insert(constraint).select().single();
    if (error) throw error;
    return data;
  }

  async updateSoftConstraint(id: string, constraint: Partial<InsertSoftConstraint>): Promise<SoftConstraint> {
    const { data, error } = await supabaseAdmin.from('soft_constraints').update(constraint).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async listSoftConstraints(): Promise<SoftConstraint[]> {
    const { data, error } = await supabaseAdmin.from('soft_constraints').select('*');
    if (error) throw error;
    return data;
  }

  async deleteConstraint(id: string): Promise<void> {
    const { error } = await supabaseAdmin.from('soft_constraints').delete().eq('id', id);
    if (error) throw error;
  }

  // Swap Requests
  async createSwapRequest(swap: InsertSwapRequest): Promise<SwapRequest> {
    const { data, error } = await supabaseAdmin.from('swap_requests').insert(swap).select().single();
    if (error) throw error;
    return data;
  }

  async updateSwapRequest(id: string, swap: Partial<InsertSwapRequest>): Promise<SwapRequest> {
    const { data, error } = await supabaseAdmin.from('swap_requests').update(swap).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async listSwapRequestsByUser(userId: string): Promise<SwapRequest[]> {
    const { data, error } = await supabaseAdmin.from('swap_requests').select('*').eq('requester_id', userId);
    if (error) throw error;
    return data;
  }

  async listIncomingSwapRequests(userId: string): Promise<SwapRequest[]> {
    const { data, error } = await supabaseAdmin.from('swap_requests').select('*').eq('target_user_id', userId);
    if (error) throw error;
    return data;
  }

  // Leave Requests
  async createLeaveRequest(leave: InsertLeaveRequest): Promise<LeaveRequest> {
    const { data, error } = await supabaseAdmin.from('leave_requests').insert(leave).select().single();
    if (error) throw error;
    return data;
  }

  async updateLeaveRequest(id: string, leave: Partial<InsertLeaveRequest>): Promise<LeaveRequest> {
    const { data, error } = await supabaseAdmin.from('leave_requests').update(leave).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async listLeaveRequests(userId: string): Promise<LeaveRequest[]> {
    const { data, error } = await supabaseAdmin.from('leave_requests').select('*').eq('user_id', userId);
    if (error) throw error;
    return data;
  }

  async getApprovedLeave(userId: string): Promise<LeaveRequest[]> {
    const { data, error } = await supabaseAdmin.from('leave_requests').select('*').eq('user_id', userId).eq('status', 'approved');
    if (error) throw error;
    return data;
  }

  // Approvals
  async createScheduleApproval(approval: InsertScheduleApproval): Promise<ScheduleApproval> {
    const { data, error } = await supabaseAdmin.from('schedule_approvals').insert(approval).select().single();
    if (error) throw error;
    return data;
  }

  async listPendingApprovals(role: string): Promise<Schedule[]> {
    // This is simplified - in production would join with schedule_approvals table
    const { data, error } = await supabaseAdmin.from('schedules').select('*').eq('status', 'submitted');
    if (error) throw error;
    return data;
  }

  async updateScheduleApproval(id: string, approved: boolean, reason?: string): Promise<ScheduleApproval> {
    const { data, error } = await supabaseAdmin.from('schedule_approvals')
      .update({ approved, reason, approved_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  // Notifications
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const { data, error } = await supabaseAdmin.from('notifications').insert(notification).select().single();
    if (error) throw error;
    return data;
  }

  async listNotifications(userId: string): Promise<Notification[]> {
    const { data, error } = await supabaseAdmin.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    const { error } = await supabaseAdmin.from('notifications').update({ read: true }).eq('id', id);
    if (error) throw error;
  }

  async markAllAsRead(userId: string): Promise<void> {
    const { error } = await supabaseAdmin.from('notifications').update({ read: true }).eq('user_id', userId);
    if (error) throw error;
  }

  // Audit Logs
  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const { data, error } = await supabaseAdmin.from('audit_logs').insert(log).select().single();
    if (error) throw error;
    return data;
  }

  async listAuditLogs(): Promise<AuditLog[]> {
    const { data, error } = await supabaseAdmin.from('audit_logs').select('*').order('timestamp', { ascending: false });
    if (error) throw error;
    return data;
  }

  // User Preferences
  async getUserPreferences(userId: string): Promise<UserPreferences | null> {
    const { data, error } = await supabaseAdmin.from('user_preferences').select('*').eq('user_id', userId).single();
    if (error) return null;
    return data;
  }

  async upsertUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences> {
    const { data, error } = await supabaseAdmin.from('user_preferences').upsert(prefs).select().single();
    if (error) throw error;
    return data;
  }
}

export const storage = new SupabaseStorage();
