'use client';

import { Eye, EyeClosed, LoaderCircle } from 'lucide-react';
import { useActionState, useEffect, useState, useRef } from 'react';
import { InputError } from '@/app/components/input-error';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { useSearchParams } from 'next/navigation';
import { resetPassword } from '@/app/actions/resetpassword';
import { CsrfTokenProps } from '@/app/types';
import { TextLink } from '@/app/components/text-link';
import { PasswordChecklist } from '@/app/components/password-checklist';
import Link from 'next/link';
import AppLogoIconSvg from '@/app/components/app-logo-icon-svg';

export default function ResetPasswordClient({ csrfToken }: CsrfTokenProps) {
    const searchParams = useSearchParams();
    const [state, action, pending] = useActionState(resetPassword, undefined);
    const [lastMessage, setLastMessage] = useState(state?.message);

    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

    // Estado apenas para a checklist de senha em tempo real
    const [passwordVal, setPasswordVal] = useState('');

    // Referência do formulário para podermos limpá-lo facilmente após o sucesso
    const formRef = useRef<HTMLFormElement>(null);

    const toggleShowPassword = () => setShowPassword(!showPassword);
    const toggleShowPasswordConfirm = () => setShowPasswordConfirm(!showPasswordConfirm);

    // Limpa o formulário quando a ação for concluída com sucesso
    if (state?.message && state.message !== lastMessage) {
        setLastMessage(state.message);
        setPasswordVal(''); // Limpa o estado visual da checklist
    }

    useEffect(() => {
        if (!state?.message) return;
        formRef.current?.reset();
    }, [state?.message]);
    return (
        <div className="space-y-6 w-full 2xl:w-2/4">
            <div className="flex flex-col items-center gap-2 text-center mx-auto">
                <Link
                    href="/"
                    className="size-16 dark:invert 2xl:hidden rounded-full"
                >
                    <AppLogoIconSvg className="rounded-full" />
                </Link>
                <h1 className="text-xl font-medium">Reset password</h1>
                <p className="text-muted-foreground text-sm text-balance">
                    Please enter your new password below.
                </p>
            </div>

            <form
                ref={formRef}
                action={action}
                className="w-full max-w-xs flex flex-col gap-6 mx-auto"
            >
                <input
                    type="hidden"
                    name="csrfToken"
                    value={csrfToken ?? ''}
                />

                <div className="grid gap-6">
                    <div className="grid gap-2">
                        <Label htmlFor="token">Token</Label>
                        <Input
                            id="token"
                            type="text"
                            name="token"
                            tabIndex={1}
                            defaultValue={searchParams.get('token') ?? ''}
                            readOnly
                            required
                            className="block w-full cursor-default"
                        />
                        {state?.errors?.token?.[0] && <InputError message={state.errors.token[0]} />}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                            <Input
                                id="password"
                                name="password"
                                autoComplete="off"
                                type={showPassword ? "text" : "password"}
                                tabIndex={2}
                                className="block w-full"
                                autoFocus
                                onChange={(e) => setPasswordVal(e.target.value)}
                                placeholder="Password"
                                required
                            />
                            <button
                                type="button"
                                title={showPassword ? "Hide password" : "Show password"}
                                onClick={toggleShowPassword}
                                className="btn-icon-toggle"
                            >
                                {showPassword ? <Eye /> : <EyeClosed />}
                            </button>
                        </div>
                        <PasswordChecklist password={passwordVal} />
                        {state?.errors?.password?.[0] && <InputError message={state.errors.password[0]} />}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="password_confirmation">Confirm your password</Label>
                        <div className="relative">
                            <Input
                                id="password_confirmation"
                                name="password_confirmation"
                                autoComplete="off"
                                type={showPasswordConfirm ? "text" : "password"}
                                tabIndex={3}
                                placeholder="Confirm your password"
                                required
                                className="block w-full"
                            />
                            <button
                                type="button"
                                title={showPasswordConfirm ? "Hide password" : "Show password"}
                                onClick={toggleShowPasswordConfirm}
                                className="btn-icon-toggle"
                            >
                                {showPasswordConfirm ? <Eye /> : <EyeClosed />}
                            </button>
                        </div>
                        {state?.errors?.password_confirmation?.[0] && <InputError message={state.errors.password_confirmation[0]} />}
                    </div>

                    <Button
                        type="submit"
                        disabled={pending}
                        className="mt-4 w-full cursor-pointer"
                    >
                        {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        Reset password
                    </Button>
                </div>
            </form>

            {state?.message && <p className="mb-4 text-center text-sm font-medium text-blue-600">{state.message}</p>}
            {state?.warning && <p className="mb-4 text-center text-sm font-medium text-red-600">{state.warning}</p>}

            {state?.message && (
                <div className="text-muted-foreground space-x-1 text-center text-sm">
                    <span>go back to</span>
                    <TextLink href="/login">Log in</TextLink>
                </div>
            )}
        </div>
    );
}