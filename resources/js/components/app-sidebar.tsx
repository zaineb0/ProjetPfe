import { NavFooter } from '@/components/nav-footer';
import { NavGrouped } from '@/components/nav-grouped';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { resolveUrl } from '@/lib/utils';
import { NavGroup, SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Folder, LayoutGrid, LayoutDashboard, ShieldCheck, Users, Briefcase, Settings, Building } from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const userRole = auth.user.role;

    const isClient = userRole === 'client';

    const navGroups: NavGroup[] = [];

    // Main Platform Group
    const platformItems = [];

    // Only add Dashboard if NOT a client and NOT a manager (manager has Manager Dashboard)
    if (!isClient && userRole !== 'manager') {
        platformItems.push({
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        });
    }

    // Add role-specific dashboards
    if (userRole === 'technician') {
        platformItems.push({
            title: 'Tech Dashboard',
            href: '/technician/dashboard',
            icon: LayoutDashboard,
        });
    }

    if (userRole === 'manager') {
        platformItems.push({
            title: 'Manager Dashboard',
            href: '/manager/dashboard',
            icon: ShieldCheck,
        });
        platformItems.push({
            title: 'Company Management',
            href: '/manager/companies',
            icon: Building,
        });
        platformItems.push({
            title: 'Team Management',
            href: '/manager/team',
            icon: Users,
        });
        platformItems.push({
            title: 'User Management',
            href: '/manager/users',
            icon: Settings,
        });
    }

    // Common items
    if (userRole !== 'manager') {
        platformItems.push({
            title: 'Tickets',
            href: '/tickets',
            icon: Folder,
        });
    }

    navGroups.push({
        title: 'Platform',
        items: platformItems,
    });

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={resolveUrl(isClient ? '/tickets' : dashboard())} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavGrouped groups={navGroups} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={[]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
