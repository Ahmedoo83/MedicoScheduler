import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Schedule } from '@shared/schema';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function Approvals() {
  const { toast } = useToast();
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const { data: pendingSchedules = [], isLoading } = useQuery<Schedule[]>({
    queryKey: ['/api/approvals/pending'],
  });

  const approveMutation = useMutation({
    mutationFn: async (scheduleId: string) => {
      return apiRequest('POST', `/api/approvals/${scheduleId}/approve`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/approvals/pending'] });
      toast({
        title: 'Schedule approved',
        description: 'The schedule has been approved successfully.',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to approve schedule',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ scheduleId, reason }: { scheduleId: string; reason: string }) => {
      return apiRequest('POST', `/api/approvals/${scheduleId}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/approvals/pending'] });
      toast({
        title: 'Schedule rejected',
        description: 'The schedule has been rejected.',
      });
      setRejectDialogOpen(false);
      setSelectedSchedule(null);
      setRejectionReason('');
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to reject schedule',
      });
    },
  });

  const handleReject = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setRejectDialogOpen(true);
  };

  const confirmReject = () => {
    if (selectedSchedule && rejectionReason.trim()) {
      rejectMutation.mutate({
        scheduleId: selectedSchedule.id,
        reason: rejectionReason,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">Approval Queue</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Review and approve pending schedules
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Loading approvals...
          </CardContent>
        </Card>
      ) : pendingSchedules.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
            <p className="text-sm text-muted-foreground">
              No schedules pending your approval
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingSchedules.map((schedule) => (
            <Card key={schedule.id} data-testid={`card-approval-${schedule.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl font-semibold">{schedule.name}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(schedule.startDate).toLocaleDateString()} -{' '}
                      {new Date(schedule.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className="bg-schedule-status-submitted text-schedule-status-submitted-foreground">
                    Pending Review
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {schedule.notes && (
                    <div>
                      <Label className="text-sm font-medium">Notes:</Label>
                      <p className="text-sm text-muted-foreground mt-1">{schedule.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      variant="outline"
                      className="flex-1"
                      data-testid={`button-view-${schedule.id}`}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleReject(schedule)}
                      data-testid={`button-reject-${schedule.id}`}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => approveMutation.mutate(schedule.id)}
                      disabled={approveMutation.isPending}
                      data-testid={`button-approve-${schedule.id}`}
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Reject Schedule</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this schedule
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-sm font-medium">
              Rejection Reason
            </Label>
            <Textarea
              id="reason"
              placeholder="Explain why this schedule is being rejected..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
              data-testid="input-rejection-reason"
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false);
                setRejectionReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmReject}
              disabled={!rejectionReason.trim() || rejectMutation.isPending}
              data-testid="button-confirm-reject"
            >
              {rejectMutation.isPending ? 'Rejecting...' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
