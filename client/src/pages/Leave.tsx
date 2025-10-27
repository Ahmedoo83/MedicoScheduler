import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Calendar } from 'lucide-react';
import { LeaveRequest } from '@shared/schema';

export default function Leave() {
  const { data: leaveRequests = [], isLoading } = useQuery<LeaveRequest[]>({
    queryKey: ['/api/leave-requests'],
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      proposed: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
      approved: 'bg-green-500/10 text-green-600 dark:text-green-400',
      rejected: 'bg-red-500/10 text-red-600 dark:text-red-400',
    };
    return variants[status] || variants.proposed;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Leave Requests</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Manage your time off and leave requests
          </p>
        </div>
        <Button data-testid="button-request-leave">
          <Plus className="mr-2 h-4 w-4" />
          Request Leave
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Loading leave requests...
          </CardContent>
        </Card>
      ) : leaveRequests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No leave requests</h3>
            <p className="text-sm text-muted-foreground mb-4">
              You haven't requested any time off yet
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Request Your First Leave
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {leaveRequests.map((request) => (
            <Card key={request.id} data-testid={`card-leave-${request.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <CardTitle className="text-base font-semibold">
                    {new Date(request.startDate).toLocaleDateString()} -{' '}
                    {new Date(request.endDate).toLocaleDateString()}
                  </CardTitle>
                  <Badge className={getStatusBadge(request.status || 'proposed')}>
                    {request.status?.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {request.reason && (
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Reason:</span> {request.reason}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Requested on {new Date(request.createdAt!).toLocaleDateString()}
                  </p>
                  {request.approvedAt && (
                    <p className="text-xs text-muted-foreground">
                      {request.status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
                      {new Date(request.approvedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
