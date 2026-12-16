'use client';

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar, } from '@/app/components/ui/sidebar';
import AppLogoSvg from '@/app/components/app-logo-svg';
import Link from 'next/link';
import { NavMainAdmins } from '@/app/components/nav-main-admins';
import { LayoutGrid, UserRound, UserRoundCog, UserRoundPlus, UsersRound } from 'lucide-react';
import { NavMainUsers } from '@/app/components/nav-main-users';
import { NavUser } from '@/app/components/nav-user';
import { NavMainItemProps, ProfileForm, UserRole } from '@/app/types';
import { NavMainUsersDashboard } from '@/app/components/nav-main-users-dashboard';

type DashboardSidebarProps = React.ComponentProps<typeof Sidebar> & {
    user: ProfileForm;
    userType: UserRole;
}

const adminNavItems: NavMainItemProps[] = [
    {
        title: 'Admins',
        href: '/dashboard/admins',
        icon: UserRoundCog
    },
    {
        title: 'Users',
        href: '/dashboard/admins/users',
        icon: UsersRound
    }
];
const usersDashboardNavItems: NavMainItemProps[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid
    }
];

export default function DashboardSidebar({ user, userType, ...props }: DashboardSidebarProps) {
    const { isMobile, setOpenMobile } = useSidebar();
    const canViewAdminUserNav = ['ADMIN', 'USER'].includes(userType);
    const userNavItems: NavMainItemProps[] = [
        {
            title: 'User',
            href: '/dashboard/user',
            icon: UserRound
        },
        ...(canViewAdminUserNav ? [
            {
                title: 'Register User',
                href: '/dashboard/user/register',
                icon: UserRoundPlus
            },
            {
                title: 'Clients',
                href: '/dashboard/user/clients',
                icon: UsersRound
            }
        ] : [])
    ];
    const handleLinkClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        };
    };
    return (
        <Sidebar
            collapsible="icon"
            variant="floating"
            {...props}
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link
                                href="/dashboard"
                                onClick={handleLinkClick}
                                prefetch
                            >
                                <AppLogoSvg />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            {userType === 'ADMIN' && (
                <SidebarContent
                    key="admin"
                    className="flex-none"
                >
                    <NavMainAdmins items={adminNavItems} />
                </SidebarContent>
            )}
            {userType && (
                <SidebarContent
                    key="user"
                    className="flex-none"
                >
                    <NavMainUsers items={userNavItems} />
                </SidebarContent>
            )}
            <SidebarContent key="dashboard">
                <NavMainUsersDashboard items={usersDashboardNavItems} />
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}