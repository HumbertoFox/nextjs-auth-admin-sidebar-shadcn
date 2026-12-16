'use client';

import { DashboardSidebarHeader } from '@/app/components/dashboard-sidebar-header';
import { BreadcrumbItemProps, HeadingProps } from '@/app/types';
import { usePathname } from 'next/navigation';

const breadcrumbMap: Record<string, BreadcrumbItemProps[]> = {
    '/dashboard/settings': [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Settings' }
    ],
    '/dashboard/settings/profile': [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Settings', href: '/dashboard/settings' },
        { text: 'Profile' }
    ],
    '/dashboard/settings/verify-email': [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Settings', href: '/dashboard/settings' },
        { text: 'Verify Email' }
    ],
    '/dashboard/settings/password': [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Settings', href: '/dashboard/settings' },
        { text: 'Password' }
    ],
    '/dashboard/settings/appearance': [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Settings', href: '/dashboard/settings' },
        { text: 'Appearance' }
    ],
};

export default function Heading({ title, description }: HeadingProps) {
    const currentPath = usePathname();
    const breadcrumbItems = breadcrumbMap[currentPath] || [];
    return (
        <>
            <DashboardSidebarHeader items={breadcrumbItems} />
            <div className="mb-8 my-1 px-4 space-y-0.5">
                <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
                {description && <p className="text-muted-foreground text-sm">{description}</p>}
            </div>
        </>
    );
}