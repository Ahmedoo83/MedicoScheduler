import { 
  Calendar, 
  Users, 
  Settings, 
  FileText, 
  Clock, 
  AlertCircle,
  CheckSquare,
  BarChart3,
  BookOpen,
  UserCog,
  CalendarClock,
  Bell
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { useLocation, Link } from 'wouter';

export function AppSidebar() {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const getMenuItems = () => {
    const commonItems = [
      { title: 'My Schedule', url: '/schedule', icon: Calendar },
      { title: 'Swap Shifts', url: '/swaps', icon: Clock },
      { title: 'Leave Requests', url: '/leave', icon: FileText },
      { title: 'Notifications', url: '/notifications', icon: Bell },
    ];

    const adminItems = [
      { title: 'User Management', url: '/admin/users', icon: Users },
      { title: 'Shift Templates', url: '/admin/shifts', icon: CalendarClock },
      { title: 'Constraints', url: '/admin/constraints', icon: AlertCircle },
      { title: 'Audit Log', url: '/admin/audit', icon: FileText },
    ];

    const schedulingItems = [
      { title: 'Create Schedule', url: '/scheduling', icon: Calendar },
      { title: 'Fairness Dashboard', url: '/fairness', icon: BarChart3 },
    ];

    const approvalItems = [
      { title: 'Approval Queue', url: '/approvals', icon: CheckSquare },
    ];

    const coordinatorItems = [
      { title: 'Academic Activities', url: '/academic', icon: BookOpen },
    ];

    const role = user.role;
    let items = [...commonItems];

    if (role === 'admin_staff') {
      items = [...adminItems, ...items];
    }

    if (role === 'chief_resident') {
      items = [...schedulingItems, ...items, ...adminItems];
    }

    if (['unit_head', 'program_director', 'department_head'].includes(role)) {
      items = [...approvalItems, ...items];
    }

    if (role === 'academic_coordinator') {
      items = [...coordinatorItems, ...approvalItems, ...items];
    }

    return items;
  };

  const menuItems = getMenuItems();

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-base font-semibold">Med Schedule</h2>
            <p className="text-xs text-muted-foreground capitalize">
              {user.role.replace('_', ' ')}
            </p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium uppercase tracking-wide">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url} className="flex items-center gap-3 py-3 px-4">
                      <item.icon className="h-5 w-5" />
                      <span className="text-sm">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user.email}
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
