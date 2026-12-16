'use client';

import { LoaderCircle } from 'lucide-react';
import { ChangeEvent, useActionState, useState } from 'react';
import { InputError } from '@/app/components/input-error';
import { TextLink } from '@/app/components/text-link';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { forgotPassword } from '@/app/actions/forgotpassword';
import { CsrfTokenProps } from '@/app/types';
import Link from 'next/link';
import AppLogoIconSvg from '@/app/components/app-logo-icon-svg';

export default function ForgotPasswordClient({ csrfToken }: CsrfTokenProps) {
    const [state, action, pending] = useActionState(forgotPassword, undefined);
    const [data, setData] = useState<Required<{ email: string }>>({ email: '' });

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };
    return (
        <div className="space-y-6 w-full 2xl:w-2/4">
            <div className="flex flex-col items-center gap-2 text-center mx-auto">
                <Link
                    href="/"
                    className="size-16 dark:invert 2xl:hidden rounded-full"
                >
                    <AppLogoIconSvg className="rounded-full" />
                </Link>
                <h1 className="text-xl font-medium">Forgot your password?</h1>
                <p className="text-muted-foreground text-sm text-balance">
                    Enter your email to receive a link to reset your password.
                </p>
            </div>
            {state?.message && <div className="mb-4 text-center text-sm font-medium text-blue-600">{state.message}</div>}
            {state?.error && <div className="mb-4 text-center text-sm font-medium text-red-600">{state.error}</div>}

            <div className="space-y-6">
                <form
                    action={action}
                    className="w-full max-w-xs flex flex-col gap-6 mx-auto"
                >
                    {/* CSRF Token nativo e invisível no formulário */}
                    <input
                        type="hidden"
                        name="csrfToken"
                        value={csrfToken ?? ''}
                    />

                    <div className="grid gap-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            autoFocus
                            onChange={handleChange}
                            placeholder="email@example.com"
                            required
                        />
                        {state?.errors?.email?.[0] && <InputError message={state.errors.email[0]} />}
                    </div>

                    <div className="my-6 flex items-center justify-start">
                        <Button
                            type="submit"
                            disabled={pending || Boolean(state?.message)}
                            className="w-full cursor-pointer"
                        >
                            {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            Send password reset link
                        </Button>
                    </div>
                </form>

                <div className="text-muted-foreground space-x-1 text-center text-sm">
                    <span>Or, go back to</span>
                    <TextLink href="/login">Log in</TextLink>
                </div>
            </div>
        </div>
    );
}