import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

type ViolationPanelProps = {
  scheduleId: string;
};

type Violation = {
  id: string;
  type: 'hard' | 'soft';
  rule: string;
  description: string;
  affectedUserId?: string;
  affectedUserName?: string;
};

export function ViolationPanel({ scheduleId }: ViolationPanelProps) {
  // Mock data for now - will be replaced with real API call
  const violations: Violation[] = [
    {
      id: '1',
      type: 'hard',
      rule: 'ACGME 80-hour week',
      description: 'Dr. Smith has 85 hours scheduled in week of 2024-01-15',
      affectedUserId: 'user1',
      affectedUserName: 'Dr. Smith',
    },
    {
      id: '2',
      type: 'soft',
      rule: 'Max consecutive nights',
      description: 'Dr. Johnson has 6 consecutive night shifts (limit: 5)',
      affectedUserId: 'user2',
      affectedUserName: 'Dr. Johnson',
    },
  ];

  const hardViolations = violations.filter(v => v.type === 'hard');
  const softViolations = violations.filter(v => v.type === 'soft');

  return (
    <Card className="lg:sticky lg:top-24">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Constraint Violations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] pr-4">
          <div className="space-y-4">
            {hardViolations.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className="bg-violation-hard text-violation-hard-foreground">
                    {hardViolations.length} Hard
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Blocks publication
                  </span>
                </div>
                {hardViolations.map((violation) => (
                  <Alert key={violation.id} className="border-l-4 border-l-violation-hard">
                    <AlertCircle className="h-4 w-4 text-violation-hard" />
                    <AlertDescription className="text-sm">
                      <p className="font-medium text-foreground mb-1">
                        {violation.rule}
                      </p>
                      <p className="text-muted-foreground">
                        {violation.description}
                      </p>
                      {violation.affectedUserName && (
                        <p className="text-xs mt-2 text-muted-foreground">
                          Affects: {violation.affectedUserName}
                        </p>
                      )}
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            )}

            {softViolations.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className="bg-violation-soft text-violation-soft-foreground">
                    {softViolations.length} Soft
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Warnings only
                  </span>
                </div>
                {softViolations.map((violation) => (
                  <Alert key={violation.id} className="border-l-4 border-l-violation-soft">
                    <AlertTriangle className="h-4 w-4 text-violation-soft" />
                    <AlertDescription className="text-sm">
                      <p className="font-medium text-foreground mb-1">
                        {violation.rule}
                      </p>
                      <p className="text-muted-foreground">
                        {violation.description}
                      </p>
                      {violation.affectedUserName && (
                        <p className="text-xs mt-2 text-muted-foreground">
                          Affects: {violation.affectedUserName}
                        </p>
                      )}
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            )}

            {violations.length === 0 && (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  No violations detected
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Schedule is compliant with all rules
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
