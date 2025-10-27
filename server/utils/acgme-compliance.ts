import { ShiftAssignment, LeaveRequest } from '@shared/schema';

export interface ACGMEViolation {
  type: 'hard' | 'soft';
  rule: string;
  description: string;
  userId?: string;
}

export class ACGMECompliance {
  // Check 80-hour work week (averaged over 4 weeks)
  static check80HourWeek(assignments: ShiftAssignment[], userId: string): ACGMEViolation | null {
    const userAssignments = assignments.filter(a => a.userId === userId);
    
    // Calculate total hours over 4 weeks
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    
    const recentAssignments = userAssignments.filter(a => 
      new Date(a.startDateTime) >= fourWeeksAgo
    );
    
    const totalHours = recentAssignments.reduce((sum, assignment) => {
      const start = new Date(assignment.startDateTime);
      const end = new Date(assignment.endDateTime);
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      return sum + hours;
    }, 0);
    
    if (totalHours > 320) { // 80 hours * 4 weeks
      return {
        type: 'hard',
        rule: 'ACGME 80-Hour Week',
        description: `Total hours: ${Math.round(totalHours)}h over 4 weeks (limit: 320h)`,
        userId
      };
    }
    
    return null;
  }

  // Check 24-hour continuous duty maximum
  static check24HourShift(assignment: ShiftAssignment): ACGMEViolation | null {
    const start = new Date(assignment.startDateTime);
    const end = new Date(assignment.endDateTime);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    
    if (hours > 28) { // 24 hours + 4 hours for transitions
      return {
        type: 'hard',
        rule: '24-Hour Continuous Duty',
        description: `Shift duration: ${Math.round(hours)}h (limit: 28h including transitions)`,
        userId: assignment.userId || undefined
      };
    }
    
    return null;
  }

  // Check minimum 8 hours off between shifts
  static check8HourMinimum(assignments: ShiftAssignment[], userId: string): ACGMEViolation | null {
    const userAssignments = assignments
      .filter(a => a.userId === userId)
      .sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime());
    
    for (let i = 0; i < userAssignments.length - 1; i++) {
      const currentEnd = new Date(userAssignments[i].endDateTime);
      const nextStart = new Date(userAssignments[i + 1].startDateTime);
      const hoursBetween = (nextStart.getTime() - currentEnd.getTime()) / (1000 * 60 * 60);
      
      if (hoursBetween < 8) {
        return {
          type: 'hard',
          rule: 'Minimum 8 Hours Off Between Shifts',
          description: `Only ${Math.round(hoursBetween)}h between shifts (minimum: 8h)`,
          userId
        };
      }
    }
    
    return null;
  }

  // Check one day off per week
  static checkOneDayOffPerWeek(assignments: ShiftAssignment[], userId: string): ACGMEViolation | null {
    const userAssignments = assignments.filter(a => a.userId === userId);
    
    // Group assignments by week
    const weeks = new Map<string, ShiftAssignment[]>();
    userAssignments.forEach(assignment => {
      const date = new Date(assignment.startDateTime);
      const weekKey = `${date.getFullYear()}-W${Math.ceil(date.getDate() / 7)}`;
      if (!weeks.has(weekKey)) {
        weeks.set(weekKey, []);
      }
      weeks.get(weekKey)!.push(assignment);
    });
    
    // Check each week for a 24-hour period without duty
    for (const [weekKey, weekAssignments] of weeks) {
      const sortedAssignments = weekAssignments.sort((a, b) => 
        new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()
      );
      
      let hasFullDayOff = false;
      for (let i = 0; i < sortedAssignments.length - 1; i++) {
        const currentEnd = new Date(sortedAssignments[i].endDateTime);
        const nextStart = new Date(sortedAssignments[i + 1].startDateTime);
        const hoursBetween = (nextStart.getTime() - currentEnd.getTime()) / (1000 * 60 * 60);
        
        if (hoursBetween >= 24) {
          hasFullDayOff = true;
          break;
        }
      }
      
      if (!hasFullDayOff && weekAssignments.length > 0) {
        return {
          type: 'hard',
          rule: 'One Day Off Per Week',
          description: `No 24-hour period free from duty in ${weekKey}`,
          userId
        };
      }
    }
    
    return null;
  }

  // Check all ACGME rules for a user
  static checkAllRules(assignments: ShiftAssignment[], userId: string): ACGMEViolation[] {
    const violations: ACGMEViolation[] = [];
    
    const weekViolation = this.check80HourWeek(assignments, userId);
    if (weekViolation) violations.push(weekViolation);
    
    const minOffViolation = this.check8HourMinimum(assignments, userId);
    if (minOffViolation) violations.push(minOffViolation);
    
    const dayOffViolation = this.checkOneDayOffPerWeek(assignments, userId);
    if (dayOffViolation) violations.push(dayOffViolation);
    
    // Check each assignment for 24-hour rule
    assignments.filter(a => a.userId === userId).forEach(assignment => {
      const shiftViolation = this.check24HourShift(assignment);
      if (shiftViolation) violations.push(shiftViolation);
    });
    
    return violations;
  }

  // Check for overlapping shifts (clinical vs academic)
  static checkTimeConflicts(
    assignments: ShiftAssignment[],
    academicActivities: any[],
    userId: string
  ): ACGMEViolation[] {
    const violations: ACGMEViolation[] = [];
    const userAssignments = assignments.filter(a => a.userId === userId);
    const userActivities = academicActivities.filter(a => 
      a.participants && Array.isArray(a.participants) && a.participants.includes(userId)
    );
    
    // Check for overlaps
    userAssignments.forEach(assignment => {
      const assignStart = new Date(assignment.startDateTime);
      const assignEnd = new Date(assignment.endDateTime);
      
      userActivities.forEach(activity => {
        const actStart = new Date(activity.startDateTime);
        const actEnd = new Date(activity.endDateTime);
        
        // Check if there's any overlap (even 15 minutes)
        if (
          (assignStart < actEnd && assignEnd > actStart) ||
          (actStart < assignEnd && actEnd > assignStart)
        ) {
          violations.push({
            type: 'hard',
            rule: 'Clinical/Academic Conflict',
            description: `Shift overlaps with academic activity "${activity.title}"`,
            userId
          });
        }
      });
    });
    
    return violations;
  }
}
