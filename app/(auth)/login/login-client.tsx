'use client';

import { Eye, EyeClosed, LoaderCircle } from 'lucide-react';
import { ChangeEvent, startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { InputError } from '@/app/components/input-error';
import { TextLink } from '@/app/components/text-link';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { loginUser } from '@/app/actions/loginuser';
import { useRouter, useSearchParams } from 'next/navigation';
import { CsrfTokenProps, LoginFormProps } from '@/app/types';
import AppLogoIconSvg from '@/app/components/app-logo-icon-svg';
import Link from 'next/link';

export function LoginClient({ csrfToken }: CsrfTokenProps) {
    const searchParams = useSearchParams();
    const emailFromParams = searchParams.get('email') ?? '';
    const statusFromParams = searchParams.get('status');
    const router = useRouter();
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const [state, action, pending] = useActionState(loginUser, undefined);
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
    const [lastSeenRetryAfterSeconds, setLastSeenRetryAfterSeconds] = useState(state?.retryAfterSeconds);
    const [isVisibledPassword, setIsVisibledPassword] = useState(false);
    const [rateLimitExpired, setRateLimitExpired] = useState(false);
    const [data, setData] = useState<LoginFormProps>({
        email: emailFromParams,
        password: ''
    });

    if (state?.retryAfterSeconds !== lastSeenRetryAfterSeconds) {
        setLastSeenRetryAfterSeconds(state?.retryAfterSeconds);
        if (state?.retryAfterSeconds) {
            setSecondsLeft(state.retryAfterSeconds);
            setRateLimitExpired(false);
        }
    }

    const togglePasswordVisibility = () => setIsVisibledPassword(!isVisibledPassword);
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };
    useEffect(() => {
        if (state?.warning && emailRef.current) {
            emailRef.current.focus();
            return;
        };

        if (!state?.message) return;

        startTransition(() => {
            setData({
                email: '',
                password: ''
            });
        });
        router.push('/dashboard');
    }, [state, router]);
    useEffect(() => {
        if (!secondsLeft) return;

        const interval = setInterval(() => {
            setSecondsLeft(prev => {
                if (prev === null || prev <= 1) {
                    clearInterval(interval);
                    setRateLimitExpired(true);
                    return null;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [secondsLeft]);
    return (
        <div className="space-y-6 w-full 2xl:w-2/4">
            <div className="flex flex-col items-center gap-2 text-center mx-auto">
                <Link
                    href="/"
                    className="size-16 dark:invert 2xl:hidden rounded-full"
                >
                    <AppLogoIconSvg className="rounded-full" />
                </Link>
                <h1 className="text-xl font-medium">Log in to your account</h1>
                <p className="text-muted-foreground text-sm text-balance">
                    Enter your email and password below to log in.
                </p>
            </div>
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

                <div className="grid gap-6">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            ref={emailRef}
                            required
                            readOnly={Boolean(emailFromParams)}
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            value={data.email}
                            onChange={handleChange}
                            placeholder="email@exemple.com"
                        />
                        {state?.errors?.email?.[0] && <InputError message={state.errors.email[0]} />}
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="password">Password</Label>
                            {!statusFromParams && (
                                <TextLink
                                    href="/forgot-password"
                                    className="ml-auto text-sm"
                                    tabIndex={5}
                                >
                                    Forgot your password?
                                </TextLink>
                            )}
                        </div>

                        <div className="relative">
                            <Input
                                id="password"
                                name="password"
                                autoComplete="off"
                                type={isVisibledPassword ? "text" : "password"}
                                ref={passwordRef}
                                required
                                tabIndex={2}
                                value={data.password}
                                onChange={handleChange}
                                placeholder="Password"
                            />
                            <button
                                type="button"
                                title={isVisibledPassword ? "Hide password" : "Show password"}
                                onClick={togglePasswordVisibility}
                                className="btn-icon-toggle"
                            >
                                {isVisibledPassword ? <Eye /> : <EyeClosed />}
                            </button>
                        </div>
                        {state?.errors?.password?.[0] && <InputError message={state.errors.password[0]} />}
                    </div>

                    <Button
                        type="submit"
                        className="mt-4 w-full cursor-pointer"
                        tabIndex={3}
                        disabled={pending || secondsLeft !== null}
                    >
                        {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        Log in
                    </Button>
                </div>
            </form>

            {state?.message && <p className="mb-4 text-center text-sm font-medium text-blue-600">{state.message}</p>}
            {!state?.message && state?.warning && !rateLimitExpired && (
                <p className="mb-4 text-center text-sm font-medium text-red-400">
                    {secondsLeft !== null
                        ? `Too many login attempts. Please try again in ${secondsLeft < 60
                            ? `${secondsLeft} second${secondsLeft !== 1 ? 's' : ''}`
                            : `${Math.ceil(secondsLeft / 60)} minute${Math.ceil(secondsLeft / 60) !== 1 ? 's' : ''}`
                        }.`
                        : state.warning
                    }
                </p>
            )}
            {!state?.message && !state?.warning && statusFromParams && <p className="mb-4 text-center text-sm font-medium text-blue-600">{statusFromParams}</p>}
        </div>
    );
}