import { Calendar, momentLocalizer, View, Event } from 'react-big-calendar';
import moment from 'moment';
import { useQuery } from '@tanstack/react-query';
import { Schedule, ShiftAssignment, ShiftTemplate } from '@shared/schema';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useState } from 'react';

const localizer = momentLocalizer(moment);

type ScheduleCalendarProps = {
  schedule: Schedule;
};

export function ScheduleCalendar({ schedule }: ScheduleCalendarProps) {
  const [view, setView] = useState<View>('month');
  const [date, setDate] = useState(new Date());

  const { data: assignments = [] } = useQuery<ShiftAssignment[]>({
    queryKey: ['/api/shift-assignments', schedule.id],
  });

  const { data: templates = [] } = useQuery<ShiftTemplate[]>({
    queryKey: ['/api/shift-templates'],
  });

  const events: Event[] = assignments.map((assignment) => {
    const template = templates.find(t => t.id === assignment.shiftTemplateId);
    return {
      id: assignment.id,
      title: template?.title || 'Shift',
      start: new Date(assignment.startDateTime),
      end: new Date(assignment.endDateTime),
      resource: {
        ...assignment,
        color: template?.color || '#1976d2',
        type: template?.type,
      },
    };
  });

  return (
    <div className="h-[600px] bg-background">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        view={view}
        onView={setView}
        date={date}
        onNavigate={setDate}
        style={{ height: '100%' }}
        eventPropGetter={(event) => ({
          style: {
            backgroundColor: event.resource?.color || '#1976d2',
            borderRadius: '4px',
            border: 'none',
            fontSize: '12px',
            padding: '2px 6px',
          },
        })}
      />
    </div>
  );
}
