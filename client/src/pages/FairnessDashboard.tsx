import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Badge } from '@/components/ui/badge';

export default function FairnessDashboard() {
  const { user } = useAuth();

  // Mock data - will be replaced with real API
  const fairnessData = {
    weekendShifts: { user: 8, peerAverage: 6.5 },
    nightShifts: { user: 12, peerAverage: 10.8 },
    holidayShifts: { user: 2, peerAverage: 2.3 },
    totalHours: { user: 156, peerAverage: 148 },
  };

  const chartData = [
    {
      name: 'Weekend Shifts',
      'My Shifts': fairnessData.weekendShifts.user,
      'Peer Average': fairnessData.weekendShifts.peerAverage,
    },
    {
      name: 'Night Shifts',
      'My Shifts': fairnessData.nightShifts.user,
      'Peer Average': fairnessData.nightShifts.peerAverage,
    },
    {
      name: 'Holiday Shifts',
      'My Shifts': fairnessData.holidayShifts.user,
      'Peer Average': fairnessData.holidayShifts.peerAverage,
    },
  ];

  const getFairnessStatus = (userValue: number, peerAverage: number) => {
    const diff = ((userValue - peerAverage) / peerAverage) * 100;
    if (Math.abs(diff) < 10) return { label: 'Fair', variant: 'default' as const };
    if (diff > 0) return { label: 'Above Average', variant: 'destructive' as const };
    return { label: 'Below Average', variant: 'secondary' as const };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">Fairness Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Compare your shift distribution against peer averages
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="card-weekend-shifts">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium uppercase">Weekend Shifts</CardDescription>
            <CardTitle className="text-3xl font-bold">{fairnessData.weekendShifts.user}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Peer avg: {fairnessData.weekendShifts.peerAverage}
              </span>
              <Badge variant={getFairnessStatus(fairnessData.weekendShifts.user, fairnessData.weekendShifts.peerAverage).variant}>
                {getFairnessStatus(fairnessData.weekendShifts.user, fairnessData.weekendShifts.peerAverage).label}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-night-shifts">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium uppercase">Night Shifts</CardDescription>
            <CardTitle className="text-3xl font-bold">{fairnessData.nightShifts.user}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Peer avg: {fairnessData.nightShifts.peerAverage}
              </span>
              <Badge variant={getFairnessStatus(fairnessData.nightShifts.user, fairnessData.nightShifts.peerAverage).variant}>
                {getFairnessStatus(fairnessData.nightShifts.user, fairnessData.nightShifts.peerAverage).label}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-holiday-shifts">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium uppercase">Holiday Shifts</CardDescription>
            <CardTitle className="text-3xl font-bold">{fairnessData.holidayShifts.user}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Peer avg: {fairnessData.holidayShifts.peerAverage}
              </span>
              <Badge variant={getFairnessStatus(fairnessData.holidayShifts.user, fairnessData.holidayShifts.peerAverage).variant}>
                {getFairnessStatus(fairnessData.holidayShifts.user, fairnessData.holidayShifts.peerAverage).label}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-total-hours">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium uppercase">Total Hours (30d)</CardDescription>
            <CardTitle className="text-3xl font-bold">{fairnessData.totalHours.user}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Peer avg: {fairnessData.totalHours.peerAverage}
              </span>
              <Badge variant={getFairnessStatus(fairnessData.totalHours.user, fairnessData.totalHours.peerAverage).variant}>
                {getFairnessStatus(fairnessData.totalHours.user, fairnessData.totalHours.peerAverage).label}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Shift Distribution Comparison</CardTitle>
          <CardDescription>
            Your shifts vs. peer average for {user?.role.replace('_', ' ')}s
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.375rem',
                }}
              />
              <Legend />
              <Bar dataKey="My Shifts" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Peer Average" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
