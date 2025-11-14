import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import Papa from 'papaparse';
import { insertUserSchema, insertShiftTemplateSchema, insertScheduleSchema, insertSoftConstraintSchema } from "@shared/schema";
import { ACGMECompliance } from "./utils/acgme-compliance";
import { ScheduleGenerator } from "./utils/scheduler";
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  // ===== USER ROUTES =====
  
  // Get user profile by Supabase ID
  app.get('/api/users/profile/:supabaseUserId', async (req: Request, res: Response) => {
    try {
      const user = await storage.getUserBySupabaseId(req.params.supabaseUserId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create user
  app.post('/api/users', async (req: Request, res: Response) => {
    try {
      // Accept either camelCase or snake_case from clients and provide sensible defaults
      const body = req.body || {};
      const normalized = {
        email: body.email || body.email_address || null,
        firstName: body.firstName || body.first_name || '',
        lastName: body.lastName || body.last_name || '',
        role: body.role || 'resident',
        departmentId: body.departmentId || body.department_id || null,
        unitId: body.unitId || body.unit_id || null,
        academicYearId: body.academicYearId || body.academic_year_id || null,
        isActive: typeof body.isActive === 'boolean' ? body.isActive : true,
        supabaseUserId: body.supabaseUserId || body.supabase_user_id || null,
      };

      const userData = insertUserSchema.parse(normalized);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error: any) {
      // Zod parse errors can be verbose; return a concise message for missing fields
      const message = error?.issues ? error.issues.map((i: any) => i.message).join('; ') : error.message;
      res.status(400).json({ message });
    }
  });

  // List all users
  app.get('/api/users', async (req: Request, res: Response) => {
    try {
      const users = await storage.listUsers();
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update user
  app.patch('/api/users/:id', async (req: Request, res: Response) => {
    try {
      const user = await storage.updateUser(req.params.id, req.body);
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Deactivate user
  app.delete('/api/users/:id', async (req: Request, res: Response) => {
    try {
      await storage.deactivateUser(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Bulk upload users
  app.post('/api/users/bulk-upload', upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const fileContent = req.file.buffer.toString('utf-8');
      const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
      
      const errors: string[] = [];
      let successCount = 0;

      for (const row of parsed.data as any[]) {
        try {
          const userData = {
            firstName: row.firstName || row.first_name,
            lastName: row.lastName || row.last_name,
            email: row.email,
            role: row.role,
            departmentId: row.departmentId || row.department_id || null,
            unitId: row.unitId || row.unit_id || null,
            academicYearId: row.academicYearId || row.academic_year_id || null,
            isActive: true,
            supabaseUserId: null,
          };

          await storage.createUser(userData);
          successCount++;
        } catch (error: any) {
          errors.push(`Row with email ${row.email}: ${error.message}`);
        }
      }

      res.json({ successCount, errors });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== SHIFT TEMPLATE ROUTES =====

  app.get('/api/shift-templates', async (req: Request, res: Response) => {
    try {
      const templates = await storage.listShiftTemplates();
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/shift-templates', async (req: Request, res: Response) => {
    try {
      const templateData = insertShiftTemplateSchema.parse(req.body);
      const template = await storage.createShiftTemplate(templateData);
      res.status(201).json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch('/api/shift-templates/:id', async (req: Request, res: Response) => {
    try {
      const template = await storage.updateShiftTemplate(req.params.id, req.body);
      res.json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/shift-templates/:id', async (req: Request, res: Response) => {
    try {
      await storage.deleteShiftTemplate(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== SOFT CONSTRAINT ROUTES =====

  app.get('/api/soft-constraints', async (req: Request, res: Response) => {
    try {
      const constraints = await storage.listSoftConstraints();
      res.json(constraints);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/soft-constraints', async (req: Request, res: Response) => {
    try {
      const constraintData = insertSoftConstraintSchema.parse(req.body);
      const constraint = await storage.createSoftConstraint(constraintData);
      res.status(201).json(constraint);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch('/api/soft-constraints/:id', async (req: Request, res: Response) => {
    try {
      const constraint = await storage.updateSoftConstraint(req.params.id, req.body);
      res.json(constraint);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/soft-constraints/:id', async (req: Request, res: Response) => {
    try {
      await storage.deleteConstraint(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== SCHEDULE ROUTES =====

  app.get('/api/schedules', async (req: Request, res: Response) => {
    try {
      const schedules = await storage.listSchedules();
      res.json(schedules);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/schedules', async (req: Request, res: Response) => {
    try {
      const scheduleData = insertScheduleSchema.parse(req.body);
      const schedule = await storage.createSchedule(scheduleData);
      res.status(201).json(schedule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/schedules/:id', async (req: Request, res: Response) => {
    try {
      const schedule = await storage.getSchedule(req.params.id);
      if (!schedule) {
        return res.status(404).json({ message: 'Schedule not found' });
      }
      res.json(schedule);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Auto-propose schedule
  app.post('/api/schedules/:id/auto-propose', async (req: Request, res: Response) => {
    try {
      const schedule = await storage.getSchedule(req.params.id);
      if (!schedule) {
        return res.status(404).json({ message: 'Schedule not found' });
      }

      const templates = await storage.listShiftTemplates();
      const users = await storage.listUsers();
      const existingAssignments = await storage.listShiftAssignments(schedule.id);

      const proposedAssignments = ScheduleGenerator.generateSchedule(
        new Date(schedule.startDate),
        new Date(schedule.endDate),
        templates,
        users,
        existingAssignments
      );

      // Create the assignments
      const createdAssignments = [];
      for (const assignment of proposedAssignments) {
        const created = await storage.createShiftAssignment({
          ...assignment,
          scheduleId: schedule.id,
        });
        createdAssignments.push(created);
      }

      res.json({ assignments: createdAssignments, count: createdAssignments.length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== SHIFT ASSIGNMENT ROUTES =====

  app.get('/api/shift-assignments/:scheduleId', async (req: Request, res: Response) => {
    try {
      const assignments = await storage.listShiftAssignments(req.params.scheduleId);
      res.json(assignments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/shift-assignments', async (req: Request, res: Response) => {
    try {
      const assignment = await storage.createShiftAssignment(req.body);
      res.status(201).json(assignment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/shift-assignments/:id', async (req: Request, res: Response) => {
    try {
      await storage.deleteShiftAssignment(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== ACADEMIC ACTIVITY ROUTES =====

  app.get('/api/academic-activities', async (req: Request, res: Response) => {
    try {
      const activities = await storage.listAcademicActivities();
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/academic-activities', async (req: Request, res: Response) => {
    try {
      const activity = await storage.createAcademicActivity(req.body);
      res.status(201).json(activity);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ===== APPROVAL ROUTES =====

  app.get('/api/approvals/pending', async (req: Request, res: Response) => {
    try {
      // In production, this would filter based on the current user's role
      const pendingSchedules = await storage.listPendingApprovals('');
      res.json(pendingSchedules);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/approvals/:scheduleId/approve', async (req: Request, res: Response) => {
    try {
      const schedule = await storage.getSchedule(req.params.scheduleId);
      if (!schedule) {
        return res.status(404).json({ message: 'Schedule not found' });
      }

      // Update schedule status
      await storage.updateSchedule(req.params.scheduleId, { status: 'final_approved' });

      // Create notification
      if (schedule.createdBy) {
        await storage.createNotification({
          userId: schedule.createdBy,
          type: 'schedule_approved',
          title: 'Schedule Approved',
          message: `Your schedule "${schedule.name}" has been approved`,
          read: false,
          relatedEntityId: schedule.id,
        });
      }

      res.json({ message: 'Schedule approved' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/approvals/:scheduleId/reject', async (req: Request, res: Response) => {
    try {
      const { reason } = req.body;
      if (!reason) {
        return res.status(400).json({ message: 'Rejection reason is required' });
      }

      const schedule = await storage.getSchedule(req.params.scheduleId);
      if (!schedule) {
        return res.status(404).json({ message: 'Schedule not found' });
      }

      await storage.updateSchedule(req.params.scheduleId, { status: 'rejected' });

      // Create notification
      if (schedule.createdBy) {
        await storage.createNotification({
          userId: schedule.createdBy,
          type: 'schedule_approved',
          title: 'Schedule Rejected',
          message: `Your schedule "${schedule.name}" was rejected: ${reason}`,
          read: false,
          relatedEntityId: schedule.id,
        });
      }

      res.json({ message: 'Schedule rejected' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== SWAP REQUEST ROUTES =====

  app.get('/api/swap-requests/my-requests', async (req: Request, res: Response) => {
    try {
      // In production, would get userId from authenticated session
      const userId = req.query.userId as string || '';
      const swaps = await storage.listSwapRequestsByUser(userId);
      res.json(swaps);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/swap-requests/incoming', async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId as string || '';
      const swaps = await storage.listIncomingSwapRequests(userId);
      res.json(swaps);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/swap-requests', async (req: Request, res: Response) => {
    try {
      const swap = await storage.createSwapRequest(req.body);
      
      // Create notification for target user
      if (swap.targetUserId) {
        await storage.createNotification({
          userId: swap.targetUserId,
          type: 'swap_request',
          title: 'Shift Swap Request',
          message: 'You have a new shift swap request',
          read: false,
          relatedEntityId: swap.id,
        });
      }

      res.status(201).json(swap);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch('/api/swap-requests/:id', async (req: Request, res: Response) => {
    try {
      const swap = await storage.updateSwapRequest(req.params.id, req.body);
      res.json(swap);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ===== LEAVE REQUEST ROUTES =====

  app.get('/api/leave-requests', async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId as string || '';
      const leaves = await storage.listLeaveRequests(userId);
      res.json(leaves);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/leave-requests', async (req: Request, res: Response) => {
    try {
      const leave = await storage.createLeaveRequest(req.body);
      res.status(201).json(leave);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ===== NOTIFICATION ROUTES =====

  app.get('/api/notifications', async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId as string || '';
      const notifications = await storage.listNotifications(userId);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch('/api/notifications/:id/read', async (req: Request, res: Response) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ message: 'Notification marked as read' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/notifications/mark-all-read', async (req: Request, res: Response) => {
    try {
      const userId = req.body.userId || '';
      await storage.markAllAsRead(userId);
      res.json({ message: 'All notifications marked as read' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== AUDIT LOG ROUTES =====

  app.get('/api/audit-logs', async (req: Request, res: Response) => {
    try {
      const logs = await storage.listAuditLogs();
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== DEPARTMENT & UNIT ROUTES =====

  app.get('/api/departments', async (req: Request, res: Response) => {
    try {
      const departments = await storage.listDepartments();
      res.json(departments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/departments', async (req: Request, res: Response) => {
    try {
      const department = await storage.createDepartment(req.body);
      res.status(201).json(department);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/units', async (req: Request, res: Response) => {
    try {
      const units = await storage.listUnits();
      res.json(units);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/units', async (req: Request, res: Response) => {
    try {
      const unit = await storage.createUnit(req.body);
      res.status(201).json(unit);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
