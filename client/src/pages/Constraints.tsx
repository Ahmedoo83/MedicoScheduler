import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, AlertTriangle } from 'lucide-react';
import { SoftConstraint } from '@shared/schema';

export default function Constraints() {
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: constraints = [], isLoading } = useQuery<SoftConstraint[]>({
    queryKey: ['/api/soft-constraints'],
  });

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, string> = {
      high: 'bg-red-500/10 text-red-600 dark:text-red-400',
      medium: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
      low: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    };
    return variants[priority] || variants.medium;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Soft Constraints</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Define and prioritize scheduling constraints beyond ACGME rules
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} data-testid="button-add-constraint">
          <Plus className="mr-2 h-4 w-4" />
          Add Constraint
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Hard Constraints (ACGME)</CardTitle>
          <CardDescription>
            Automatically enforced duty-hour rules - cannot be disabled
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50">
            <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">80-Hour Work Week</p>
              <p className="text-xs text-muted-foreground">Maximum 80 hours per week averaged over 4 weeks</p>
            </div>
            <Badge variant="destructive">Required</Badge>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50">
            <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">24-Hour Continuous Duty</p>
              <p className="text-xs text-muted-foreground">Maximum 24 hours of continuous duty plus 4 hours for transitions</p>
            </div>
            <Badge variant="destructive">Required</Badge>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50">
            <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">Minimum Time Off Between Shifts</p>
              <p className="text-xs text-muted-foreground">At least 8 hours off between scheduled shifts</p>
            </div>
            <Badge variant="destructive">Required</Badge>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50">
            <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">One Day Off Per Week</p>
              <p className="text-xs text-muted-foreground">Minimum one 24-hour period free from duty every 7 days</p>
            </div>
            <Badge variant="destructive">Required</Badge>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Loading constraints...
          </CardContent>
        </Card>
      ) : constraints.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No soft constraints defined</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create custom constraints to optimize scheduling fairness
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Constraint
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Soft Constraints</CardTitle>
            <CardDescription>
              Customizable rules that improve fairness and work-life balance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {constraints.map((constraint) => (
              <div
                key={constraint.id}
                className="flex items-center gap-3 p-3 rounded-md border hover-elevate"
                data-testid={`card-constraint-${constraint.id}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium">{constraint.name}</p>
                    <Badge className={getPriorityBadge(constraint.priority)}>
                      {constraint.priority.toUpperCase()}
                    </Badge>
                    {!constraint.isActive && (
                      <Badge variant="secondary" className="text-xs">Disabled</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{constraint.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Value: {constraint.value} | Type: {constraint.ruleType}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" data-testid={`button-edit-constraint-${constraint.id}`}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" data-testid={`button-delete-constraint-${constraint.id}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
