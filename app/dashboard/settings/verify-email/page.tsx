import { getUser } from '@/app/lib/dal';
import { redirect } from 'next/navigation';
import VerifyEmailClient from './verify-email-client';
import { getCsrfToken } from '@/app/lib/csrf';
import { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingSettingsVerifyEmail } from '@/app/components/loadings/loading-settings-verify-email';

export const generateMetadata = async (): Promise<Metadata> => {
    return { title: 'Verify Email of User' };
}

export default async function VerifyEmailSettingsPage() {
    const user = await getUser();
    if (!user) redirect('/login');
    if (user.email_verified) redirect('/dashboard/settings/profile');
    const csrfToken = await getCsrfToken();
    return (
        <Suspense fallback={<LoadingSettingsVerifyEmail />}>
            <VerifyEmailClient csrfToken={csrfToken} />
        </Suspense>
    );
}