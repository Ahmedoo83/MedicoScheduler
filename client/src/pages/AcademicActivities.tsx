import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, BookOpen, Calendar } from 'lucide-react';
import { AcademicActivity } from '@shared/schema';

export default function AcademicActivities() {
  const { data: activities = [], isLoading } = useQuery<AcademicActivity[]>({
    queryKey: ['/api/academic-activities'],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Academic Activities</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Schedule teaching sessions, research activities, and educational events
          </p>
        </div>
        <Button data-testid="button-create-activity">
          <Plus className="mr-2 h-4 w-4" />
          Create Activity
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Loading activities...
          </CardContent>
        </Card>
      ) : activities.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No academic activities</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start scheduling educational sessions and research activities
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create First Activity
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <Card key={activity.id} data-testid={`card-activity-${activity.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-base font-semibold">{activity.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(activity.startDateTime).toLocaleString()} -{' '}
                      {new Date(activity.endDateTime).toLocaleString()}
                    </p>
                  </div>
                  {activity.requiresSupervisorApproval && (
                    <Badge variant={activity.supervisorApproved ? 'default' : 'secondary'}>
                      {activity.supervisorApproved ? 'Approved' : 'Pending Approval'}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              {activity.description && (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
