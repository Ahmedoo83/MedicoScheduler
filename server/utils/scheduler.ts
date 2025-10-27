import { InsertShiftAssignment, ShiftTemplate, User } from '@shared/schema';
import { ACGMECompliance } from './acgme-compliance';

export class ScheduleGenerator {
  /**
   * Auto-propose schedule using round-robin algorithm
   * This is a simple MVP implementation that:
   * 1. Gets all shift templates and users
   * 2. Assigns shifts in round-robin fashion
   * 3. Validates ACGME compliance for each assignment
   * 4. Returns proposed assignments
   */
  static generateSchedule(
    startDate: Date,
    endDate: Date,
    shiftTemplates: ShiftTemplate[],
    users: User[],
    existingAssignments: any[] = []
  ): InsertShiftAssignment[] {
    const assignments: InsertShiftAssignment[] = [];
    const currentDate = new Date(startDate);
    
    // Filter users who are active and can be assigned shifts
    const assignableUsers = users.filter(u => 
      u.isActive && ['resident', 'medical_student', 'attending_physician'].includes(u.role)
    );
    
    if (assignableUsers.length === 0) {
      return assignments;
    }
    
    let userIndex = 0;
    
    // Iterate through each day in the schedule period
    while (currentDate <= endDate) {
      // For each shift template, create an assignment
      shiftTemplates.forEach(template => {
        const [startHour, startMinute] = template.startTime.split(':').map(Number);
        const [endHour, endMinute] = template.endTime.split(':').map(Number);
        
        const shiftStart = new Date(currentDate);
        shiftStart.setHours(startHour, startMinute, 0, 0);
        
        const shiftEnd = new Date(currentDate);
        shiftEnd.setHours(endHour, endMinute, 0, 0);
        
        // If end time is before start time, it means shift crosses midnight
        if (shiftEnd < shiftStart) {
          shiftEnd.setDate(shiftEnd.getDate() + 1);
        }
        
        // Assign to next user in round-robin
        const assignedUser = assignableUsers[userIndex % assignableUsers.length];
        
        const assignment: InsertShiftAssignment = {
          scheduleId: '', // Will be set when creating the schedule
          shiftTemplateId: template.id,
          userId: assignedUser.id,
          startDateTime: shiftStart,
          endDateTime: shiftEnd,
          notes: null,
        };
        
        // Basic ACGME check before adding
        const violations = ACGMECompliance.checkAllRules(
          [...existingAssignments, assignment] as any,
          assignedUser.id
        );
        
        // Only add if no hard violations
        if (violations.filter(v => v.type === 'hard').length === 0) {
          assignments.push(assignment);
          userIndex++;
        }
      });
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return assignments;
  }

  /**
   * Calculate fairness metrics for a user
   */
  static calculateFairnessMetrics(
    userId: string,
    assignments: any[],
    allUsersInRole: User[]
  ): {
    weekendShifts: number;
    nightShifts: number;
    holidayShifts: number;
    totalHours: number;
    peerAverages: {
      weekend: number;
      night: number;
      holiday: number;
      hours: number;
    };
  } {
    const userAssignments = assignments.filter(a => a.userId === userId);
    
    let weekendShifts = 0;
    let nightShifts = 0;
    let holidayShifts = 0;
    let totalHours = 0;
    
    userAssignments.forEach(assignment => {
      const start = new Date(assignment.startDateTime);
      const end = new Date(assignment.endDateTime);
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      totalHours += hours;
      
      // Check if weekend
      if (start.getDay() === 0 || start.getDay() === 6) {
        weekendShifts++;
      }
      
      // Check if night shift (7PM - 7AM)
      if (start.getHours() >= 19 || start.getHours() < 7) {
        nightShifts++;
      }
      
      // Check if holiday (simplified - would need actual holiday list)
      // For now, we'll mark this as 0
    });
    
    // Calculate peer averages
    const peerMetrics = allUsersInRole
      .filter(u => u.id !== userId)
      .map(peer => {
        const peerAssignments = assignments.filter(a => a.userId === peer.id);
        let peerWeekend = 0;
        let peerNight = 0;
        let peerHours = 0;
        
        peerAssignments.forEach(assignment => {
          const start = new Date(assignment.startDateTime);
          const end = new Date(assignment.endDateTime);
          const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          peerHours += hours;
          
          if (start.getDay() === 0 || start.getDay() === 6) {
            peerWeekend++;
          }
          if (start.getHours() >= 19 || start.getHours() < 7) {
            peerNight++;
          }
        });
        
        return {
          weekend: peerWeekend,
          night: peerNight,
          hours: peerHours,
        };
      });
    
    const peerAverages = {
      weekend: peerMetrics.reduce((sum, p) => sum + p.weekend, 0) / Math.max(peerMetrics.length, 1),
      night: peerMetrics.reduce((sum, p) => sum + p.night, 0) / Math.max(peerMetrics.length, 1),
      holiday: 0,
      hours: peerMetrics.reduce((sum, p) => sum + p.hours, 0) / Math.max(peerMetrics.length, 1),
    };
    
    return {
      weekendShifts,
      nightShifts,
      holidayShifts,
      totalHours,
      peerAverages,
    };
  }
}
