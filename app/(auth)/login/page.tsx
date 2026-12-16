import { Suspense } from 'react';
import { Metadata } from 'next';
import { LoginClient } from './login-client';
import { LoadingLogin } from '@/app/components/loadings/loading-login';
import { getCsrfToken } from '@/app/lib/csrf';
import { adminRepository } from '@/app/lib/adminrepository';
import { redirect } from 'next/navigation';

export const generateMetadata = async (): Promise<Metadata> => {
    return { title: 'Log in' };
}

export default async function LoginPage() {
    const [isAdmin, csrfToken] = await Promise.all([
        adminRepository.getIsAdmin(),
        getCsrfToken()
    ]);
    if (!isAdmin) redirect('/register');
    return (
        <Suspense fallback={<LoadingLogin />}>
            <LoginClient
                csrfToken={csrfToken}
            />
        </Suspense>
    );
}