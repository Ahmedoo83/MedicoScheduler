import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Plus, AlertCircle, CheckCircle, Filter } from 'lucide-react';
import { Schedule } from '@shared/schema';
import { ScheduleCalendar } from '@/components/scheduling/ScheduleCalendar';
import { ViolationPanel } from '@/components/scheduling/ViolationPanel';
import { CreateScheduleDialog } from '@/components/scheduling/CreateScheduleDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

export default function Scheduling() {
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [showViolations, setShowViolations] = useState(true);

  const { data: schedules = [] } = useQuery<Schedule[]>({
    queryKey: ['/api/schedules'],
  });

  const selectedSchedule = schedules.find(s => s.id === selectedScheduleId);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { bg: string; text: string }> = {
      draft: { bg: 'bg-schedule-status-draft', text: 'text-schedule-status-draft-foreground' },
      submitted: { bg: 'bg-schedule-status-submitted', text: 'text-schedule-status-submitted-foreground' },
      published: { bg: 'bg-schedule-status-approved', text: 'text-schedule-status-approved-foreground' },
      rejected: { bg: 'bg-schedule-status-rejected', text: 'text-schedule-status-rejected-foreground' },
    };
    const variant = variants[status] || variants.draft;
    return `${variant.bg} ${variant.text}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Schedule Management</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Create and manage shift schedules with ACGME compliance
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-schedule">
          <Plus className="mr-2 h-4 w-4" />
          Create Schedule
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-xl font-semibold">Schedule Viewer</CardTitle>
              <div className="flex items-center gap-2">
                <Select value={selectedScheduleId || ''} onValueChange={setSelectedScheduleId}>
                  <SelectTrigger className="w-[250px]" data-testid="select-schedule">
                    <SelectValue placeholder="Select a schedule" />
                  </SelectTrigger>
                  <SelectContent>
                    {schedules.map((schedule) => (
                      <SelectItem key={schedule.id} value={schedule.id}>
                        <div className="flex items-center gap-2">
                          <span>{schedule.name}</span>
                          <Badge className={`text-xs ${getStatusBadge(schedule.status || 'draft')}`}>
                            {schedule.status}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {selectedSchedule ? (
                <ScheduleCalendar schedule={selectedSchedule} />
              ) : (
                <div className="py-12 text-center">
                  <CalendarIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No schedule selected</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Select a schedule from the dropdown or create a new one
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {selectedSchedule && showViolations && (
          <ViolationPanel scheduleId={selectedSchedule.id} />
        )}
      </div>

      <CreateScheduleDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
}
