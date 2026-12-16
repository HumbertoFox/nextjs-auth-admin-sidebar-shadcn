'use client';

import { LoaderCircle } from 'lucide-react';
import { startTransition, useActionState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { handleEmailVerification } from '@/app/actions/handleemailverification';
import { emailVerifiedChecked } from '@/app/actions/emailverified';
import { CsrfTokenProps } from '@/app/types';
import { Button } from '@/app/components/ui/button';
import { TextLink } from '@/app/components/text-link';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';

export default function VerifyEmailSettingsClient({ csrfToken }: CsrfTokenProps) {
    const searchParams = useSearchParams();
    const email = searchParams.get('email');
    const token = searchParams.get('token');
    const [state, action, pending] = useActionState(handleEmailVerification, undefined);
    const [resendState, resendAction, resendPending] = useActionState(emailVerifiedChecked, undefined);

    // Submete automaticamente quando chega com token na URL
    useEffect(() => {
        if (email && token) {
            const formData = new FormData();
            formData.append('email', email);
            formData.append('token', token);
            if (csrfToken) formData.append('csrfToken', csrfToken);
            startTransition(() => action(formData));
        }
    }, [email, token, csrfToken, action]);

    const handleResend = () => startTransition(() => resendAction());

    const isVerified = Boolean(state?.success);
    const resentOk = resendState === 'verification-link-sent';
    const resentError = resendState === 'verification-error';
    return (
        <div className="space-y-6">
            <div className="mb-8 my-1 space-y-0.5">
                <h2 className="text-xl font-semibold tracking-tight">Email verification</h2>
                <p className="text-muted-foreground text-sm">
                    Verify your email address to access all features.
                    {email && <> A link was sent to <span className="font-medium text-foreground">{email}</span>.</>}
                </p>
            </div>

            {/* Feedback de verificação */}
            {state?.success && <p className="text-sm font-medium text-blue-600">{state.success}</p>}
            {state?.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}

            {/* Feedback de reenvio */}
            {resentOk && (
                <p className="text-sm font-medium text-green-600">
                    A new verification link has been sent to your email.
                </p>
            )}
            {resentError && (
                <p className="text-sm font-medium text-red-600">
                    We could not send the verification email. Please try again later.
                </p>
            )}

            {!isVerified && (
                <div className="flex flex-col gap-6 max-w-sm">
                    {email && (
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                readOnly
                                className="text-gray-400 cursor-default"
                            />
                        </div>
                    )}

                    <div className="flex items-center gap-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleResend}
                            disabled={resendPending || resentOk || pending}
                            className="cursor-pointer"
                        >
                            {resendPending && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            Resend verification email
                        </Button>

                        <TextLink
                            href="/dashboard/settings/profile"
                            className="text-sm"
                        >
                            Back to profile
                        </TextLink>
                    </div>
                </div>
            )}

            {/* Após verificação bem-sucedida */}
            {isVerified && (
                <TextLink
                    href="/dashboard/settings/profile"
                    className="text-sm"
                >
                    Back to profile
                </TextLink>
            )}
        </div>
    );
}