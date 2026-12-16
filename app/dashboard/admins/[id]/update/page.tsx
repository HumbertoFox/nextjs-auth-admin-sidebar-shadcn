import { DashboardSidebarHeader } from '@/app/components/dashboard-sidebar-header';
import RegisterUpdateUserForm from '@/app/components/form-register-user';
import { LoadingRegister } from '@/app/components/loadings/loading-register';
import { getCsrfToken } from '@/app/lib/csrf';
import { userRepository } from '@/app/lib/userrepositorys';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const generateMetadata = async (): Promise<Metadata> => {
    return { title: 'Update User' };
}

const breadcrumbItems = [
    { text: 'Dashboard', href: '/dashboard' },
    { text: 'Admins', href: '/dashboard/admins' },
    { text: 'Update User' }
];

export default async function Update({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [user, csrfToken] = await Promise.all([userRepository.findById(id), getCsrfToken()]);
    if (!user) redirect('/dashboard');
    return (
        <>
            <DashboardSidebarHeader items={breadcrumbItems} />
            <Suspense fallback={<LoadingRegister />}>
                <RegisterUpdateUserForm
                    user={user}
                    isEdit={true}
                    titleForm="Update User Acount"
                    valueButton="Update Account"
                    role={user.role}
                    csrfToken={csrfToken}
                />
            </Suspense>
        </>
    );
}