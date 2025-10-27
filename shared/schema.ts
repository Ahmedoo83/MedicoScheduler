import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "admin_staff",
  "chief_resident",
  "unit_head",
  "program_director",
  "department_head",
  "academic_coordinator",
  "attending_physician",
  "resident",
  "medical_student"
]);

export const scheduleStatusEnum = pgEnum("schedule_status", [
  "draft",
  "submitted",
  "unit_approved",
  "coordinator_approved",
  "final_approved",
  "rejected",
  "published"
]);

export const leaveStatusEnum = pgEnum("leave_status", [
  "proposed",
  "approved",
  "rejected"
]);

export const swapStatusEnum = pgEnum("swap_status", [
  "pending",
  "approved",
  "rejected"
]);

export const shiftTypeEnum = pgEnum("shift_type", [
  "clinical",
  "academic",
  "on_call",
  "leave"
]);

export const constraintPriorityEnum = pgEnum("constraint_priority", [
  "high",
  "medium",
  "low"
]);

export const notificationTypeEnum = pgEnum("notification_type", [
  "schedule_published",
  "schedule_approved",
  "swap_request",
  "swap_approved",
  "shift_reminder",
  "approval_required",
  "leave_approved"
]);

// Tables
export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const units = pgTable("units", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  departmentId: varchar("department_id").references(() => departments.id),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const academicYears = pgTable("academic_years", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: userRoleEnum("role").notNull(),
  departmentId: varchar("department_id").references(() => departments.id),
  unitId: varchar("unit_id").references(() => units.id),
  academicYearId: varchar("academic_year_id").references(() => academicYears.id),
  isActive: boolean("is_active").default(true),
  supabaseUserId: text("supabase_user_id").unique(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const shiftTemplates = pgTable("shift_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  type: shiftTypeEnum("type").notNull(),
  startTime: text("start_time").notNull(), // HH:MM format
  endTime: text("end_time").notNull(), // HH:MM format
  color: text("color").notNull().default("#1976d2"),
  requiresApprovalForSwap: boolean("requires_approval_for_swap").default(true),
  staffingRequirements: jsonb("staffing_requirements"), // { role: string, quantity: number }[]
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const softConstraints = pgTable("soft_constraints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  ruleType: text("rule_type").notNull(), // e.g., "max_consecutive_nights", "min_time_off"
  value: integer("value").notNull(),
  priority: constraintPriorityEnum("priority").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const schedules = pgTable("schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: scheduleStatusEnum("status").default("draft"),
  createdBy: varchar("created_by").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const shiftAssignments = pgTable("shift_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id").references(() => schedules.id).notNull(),
  shiftTemplateId: varchar("shift_template_id").references(() => shiftTemplates.id),
  userId: varchar("user_id").references(() => users.id),
  startDateTime: timestamp("start_date_time").notNull(),
  endDateTime: timestamp("end_date_time").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const academicActivities = pgTable("academic_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  startDateTime: timestamp("start_date_time").notNull(),
  endDateTime: timestamp("end_date_time").notNull(),
  supervisorId: varchar("supervisor_id").references(() => users.id),
  requiresSupervisorApproval: boolean("requires_supervisor_approval").default(false),
  supervisorApproved: boolean("supervisor_approved"),
  participants: jsonb("participants"), // array of user IDs
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const scheduleApprovals = pgTable("schedule_approvals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id").references(() => schedules.id).notNull(),
  approverRole: userRoleEnum("approver_role").notNull(),
  approverId: varchar("approver_id").references(() => users.id),
  approved: boolean("approved"),
  reason: text("reason"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const swapRequests = pgTable("swap_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").references(() => users.id).notNull(),
  shiftAssignmentId: varchar("shift_assignment_id").references(() => shiftAssignments.id).notNull(),
  targetUserId: varchar("target_user_id").references(() => users.id),
  status: swapStatusEnum("status").default("pending"),
  reason: text("reason"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const leaveRequests = pgTable("leave_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: leaveStatusEnum("status").default("proposed"),
  reason: text("reason"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id"),
  previousValue: jsonb("previous_value"),
  newValue: jsonb("new_value"),
  reason: text("reason"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: notificationTypeEnum("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  read: boolean("read").default(false),
  relatedEntityId: varchar("related_entity_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  shiftReminders: boolean("shift_reminders").default(true),
  reminderTiming: integer("reminder_timing").default(60), // minutes before shift
  emailNotifications: boolean("email_notifications").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert Schemas
export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true, createdAt: true });
export const insertUnitSchema = createInsertSchema(units).omit({ id: true, createdAt: true });
export const insertAcademicYearSchema = createInsertSchema(academicYears).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertShiftTemplateSchema = createInsertSchema(shiftTemplates).omit({ id: true, createdAt: true });
export const insertSoftConstraintSchema = createInsertSchema(softConstraints).omit({ id: true, createdAt: true });
export const insertScheduleSchema = createInsertSchema(schedules).omit({ id: true, createdAt: true, updatedAt: true });
export const insertShiftAssignmentSchema = createInsertSchema(shiftAssignments).omit({ id: true, createdAt: true });
export const insertAcademicActivitySchema = createInsertSchema(academicActivities).omit({ id: true, createdAt: true });
export const insertScheduleApprovalSchema = createInsertSchema(scheduleApprovals).omit({ id: true, createdAt: true });
export const insertSwapRequestSchema = createInsertSchema(swapRequests).omit({ id: true, createdAt: true });
export const insertLeaveRequestSchema = createInsertSchema(leaveRequests).omit({ id: true, createdAt: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, timestamp: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({ id: true, createdAt: true, updatedAt: true });

// Types
export type Department = typeof departments.$inferSelect;
export type Unit = typeof units.$inferSelect;
export type AcademicYear = typeof academicYears.$inferSelect;
export type User = typeof users.$inferSelect;
export type ShiftTemplate = typeof shiftTemplates.$inferSelect;
export type SoftConstraint = typeof softConstraints.$inferSelect;
export type Schedule = typeof schedules.$inferSelect;
export type ShiftAssignment = typeof shiftAssignments.$inferSelect;
export type AcademicActivity = typeof academicActivities.$inferSelect;
export type ScheduleApproval = typeof scheduleApprovals.$inferSelect;
export type SwapRequest = typeof swapRequests.$inferSelect;
export type LeaveRequest = typeof leaveRequests.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type UserPreferences = typeof userPreferences.$inferSelect;

export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type InsertUnit = z.infer<typeof insertUnitSchema>;
export type InsertAcademicYear = z.infer<typeof insertAcademicYearSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertShiftTemplate = z.infer<typeof insertShiftTemplateSchema>;
export type InsertSoftConstraint = z.infer<typeof insertSoftConstraintSchema>;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;
export type InsertShiftAssignment = z.infer<typeof insertShiftAssignmentSchema>;
export type InsertAcademicActivity = z.infer<typeof insertAcademicActivitySchema>;
export type InsertScheduleApproval = z.infer<typeof insertScheduleApprovalSchema>;
export type InsertSwapRequest = z.infer<typeof insertSwapRequestSchema>;
export type InsertLeaveRequest = z.infer<typeof insertLeaveRequestSchema>;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;

// Helper types for complex data structures
export type StaffingRequirement = {
  role: string;
  quantity: number;
};
