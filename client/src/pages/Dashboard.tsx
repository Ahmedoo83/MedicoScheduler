import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, Users, AlertCircle, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import type { User as UserType, ShiftTemplate, Schedule, SwapRequest } from '@shared/schema';

export default function Dashboard() {
  const { user } = useAuth();

  // Fetch real data
  const { data: users = [], isLoading: loadingUsers } = useQuery<UserType[]>({
    queryKey: ['/api/users'],
    enabled: user?.role === 'admin_staff',
  });

  const { data: templates = [], isLoading: loadingTemplates } = useQuery<ShiftTemplate[]>({
    queryKey: ['/api/shift-templates'],
    enabled: user?.role === 'admin_staff',
  });

  const { data: schedules = [], isLoading: loadingSchedules } = useQuery<Schedule[]>({
    queryKey: ['/api/schedules'],
    enabled: ['chief_resident', 'unit_head', 'program_director', 'department_head', 'academic_coordinator'].includes(user?.role || ''),
  });

  const { data: mySwaps = [], isLoading: loadingSwaps } = useQuery<SwapRequest[]>({
    queryKey: ['/api/swap-requests/my-requests', { userId: user?.id }],
    enabled: !!user,
  });

  const { data: incomingSwaps = [] } = useQuery<SwapRequest[]>({
    queryKey: ['/api/swap-requests/incoming', { userId: user?.id }],
    enabled: !!user,
  });

  if (!user) return null;

  const isLoading = loadingUsers || loadingTemplates || loadingSchedules || loadingSwaps;

  const getDashboardCards = () => {
    const role = user.role;
    
    const commonCards = [
      {
        title: 'Upcoming Shifts',
        description: 'Next 7 days',
        icon: Calendar,
        value: '0', // Would need shift assignment query
        action: { label: 'View Schedule', href: '/schedule' }
      },
      {
        title: 'Pending Swaps',
        description: 'Awaiting response',
        icon: Clock,
        value: String(mySwaps.filter(s => s.status === 'pending').length),
        action: { label: 'Review Swaps', href: '/swaps' }
      },
    ];

    const adminCards = [
      {
        title: 'Active Users',
        description: 'Total in system',
        icon: Users,
        value: String(users.filter(u => u.isActive).length),
        action: { label: 'Manage Users', href: '/admin/users' }
      },
      {
        title: 'Shift Templates',
        description: 'Configured types',
        icon: Calendar,
        value: String(templates.length),
        action: { label: 'View Templates', href: '/admin/shifts' }
      },
    ];

    const schedulingCards = [
      {
        title: 'Draft Schedules',
        description: 'In progress',
        icon: Calendar,
        value: String(schedules.filter(s => s.status === 'draft').length),
        action: { label: 'Continue Editing', href: '/scheduling' }
      },
      {
        title: 'Submitted Schedules',
        description: 'Awaiting approval',
        icon: AlertCircle,
        value: String(schedules.filter(s => s.status === 'submitted').length),
        action: { label: 'Review Status', href: '/scheduling' }
      },
    ];

    const approvalCards = [
      {
        title: 'Pending Approvals',
        description: 'Awaiting your review',
        icon: CheckSquare,
        value: String(schedules.filter(s => s.status === 'submitted').length),
        action: { label: 'Review Queue', href: '/approvals' }
      },
    ];

    let cards = [...commonCards];

    if (role === 'admin_staff') {
      cards = [...adminCards, ...cards];
    }

    if (role === 'chief_resident') {
      cards = [...schedulingCards, ...cards];
    }

    if (['unit_head', 'program_director', 'department_head'].includes(role)) {
      cards = [...approvalCards, ...cards];
    }

    if (role === 'academic_coordinator') {
      cards = [...approvalCards, ...cards];
    }

    return cards;
  };

  const cards = getDashboardCards();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-medium tracking-tight" data-testid="text-welcome">
          Welcome back, {user.firstName}
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Here's an overview of your scheduling activity
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4" />
            <p className="text-sm text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <Card key={card.title} className="hover-elevate transition-shadow" data-testid={`card-${card.title.toLowerCase().replace(/\s+/g, '-')}`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base font-semibold">
                    {card.title}
                  </CardTitle>
                  <card.icon className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold" data-testid={`value-${card.title.toLowerCase().replace(/\s+/g, '-')}`}>{card.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {card.description}
                  </p>
                  <Button
                    variant="link"
                    className="mt-4 px-0 h-auto"
                    asChild
                    data-testid={`link-${card.action.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={card.action.href}>{card.action.label} →</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {['resident', 'medical_student'].includes(user.role) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
                <CardDescription>Common tasks for residents and students</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button variant="outline" asChild data-testid="button-request-swap">
                  <Link href="/swaps">Request Shift Swap</Link>
                </Button>
                <Button variant="outline" asChild data-testid="button-request-leave">
                  <Link href="/leave">Request Leave</Link>
                </Button>
                <Button variant="outline" asChild data-testid="button-view-fairness">
                  <Link href="/fairness">View Fairness Report</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
