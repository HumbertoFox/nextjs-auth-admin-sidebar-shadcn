'use client';

import { Eye, EyeClosed, LoaderCircle } from 'lucide-react';
import { ChangeEvent, useActionState, useState } from 'react';
import { InputError } from '@/app/components/input-error';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { handleImageChange } from '@/app/lib/handleimagechange';
import Image from 'next/image';
import { createUpdateAdminUser } from '@/app/actions/createupdateadminuser';
import { RegisterFormUserProps, roleLabels, UserFormProps, UserRole } from '@/app/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { PasswordChecklist } from '@/app/components/password-checklist';

export default function RegisterUpdateUserForm({ user, isEdit, titleForm, valueButton, role, csrfToken }: RegisterFormUserProps) {
    const [state, action, pending] = useActionState(createUpdateAdminUser, undefined);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageError, setImageError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
    const [data, setData] = useState<UserFormProps>({
        id: user?.id ?? '',
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'CLIENT',
        password: '',
        password_confirmation: '',
        avatar: user?.avatar ?? undefined
    });

    const avaliableRoles = Object.entries(roleLabels).filter(([value]) =>
        role === 'USER' ? value === 'CLIENT' : true
    );
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };
    const onImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const { preview, error } = await handleImageChange(e);
        setImagePreview(preview);
        setImageError(error);
    };
    const toggleShowPassword = () => setShowPassword(prev => !prev);
    const toggleShowPasswordConfirm = () => setShowPasswordConfirm(prev => !prev);
    return (
        <div className="max-w-96 space-y-6 p-2 mx-auto md:mx-0">
            <div className="flex flex-col items-center gap-2 text-center mx-auto">
                <h1 className="text-xl font-medium">{titleForm}</h1>
                <p className="text-muted-foreground text-sm text-balance">
                    {`Enter ${isEdit ? 'user' : 'the'} details below to ${isEdit ? 'update' : 'create an'} account.`}
                </p>
                {state?.warning && <p className="mb-4 text-center text-sm font-medium text-orange-400">{state.warning}</p>}
            </div>
            <form
                action={action}
                className="w-full flex flex-col gap-6"
            >
                <input
                    type="hidden"
                    name="csrfToken"
                    value={csrfToken ?? ''}
                />
                <div className="grid gap-6">
                    <div className="grid gap-2">
                        <Label
                            htmlFor="file"
                            className="mx-auto"
                        >
                            Profile picture &#40;optional&#41;
                        </Label>
                        <div className="flex flex-col items-center gap-3">
                            <div className="relative w-24 h-24 rounded-full overflow-hidden border border-gray-300">
                                {imagePreview ? (
                                    <Image
                                        src={imagePreview}
                                        alt="Preview avatar"
                                        width={512}
                                        height={512}
                                        className="object-cover w-full h-full"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-sm text-gray-400 bg-gray-50">
                                        No image
                                    </div>
                                )}
                            </div>

                            <Label
                                htmlFor="file"
                                title={imageError ? "Click on Select image and then Cancel." : "Select profile picture"}
                                className="cursor-pointer px-3 py-1 text-sm border rounded-md hover:bg-gray-50 dark:hover:bg-gray-800"
                            >
                                Select image
                            </Label>
                            <Input
                                id="file"
                                name="file"
                                type="file"
                                tabIndex={1}
                                accept="image/jpeg, image/png, image/webp"
                                onChange={onImageChange}
                                disabled={pending}
                                className="hidden"
                            />
                            {imageError && <InputError message={imageError} />}
                            {state?.errors?.avatar?.[0] && <InputError message={state.errors.avatar[0]} />}
                        </div>
                    </div>

                    {isEdit && (
                        <div className="grid gap-2 group">
                            <Label htmlFor="id">ID.</Label>
                            <Input
                                id="id"
                                name="id"
                                type="text"
                                required={isEdit}
                                autoComplete="id"
                                value={data.id}
                                onChange={handleChange}
                                disabled={pending}
                                readOnly
                                className="cursor-default blur-sm group-hover:blur-none transition"
                            />
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            name="name"
                            type="text"
                            required
                            autoFocus
                            tabIndex={2}
                            autoComplete="name"
                            value={data.name}
                            onChange={handleChange}
                            disabled={pending}
                            placeholder="Full name"
                        />
                        {state?.errors?.name?.[0] && <InputError message={state.errors.name[0]} />}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            required
                            tabIndex={3}
                            autoComplete="email"
                            value={data.email}
                            onChange={handleChange}
                            disabled={pending}
                            placeholder="email@exemple.com"
                        />
                        {state?.errors?.email?.[0] && <InputError message={state.errors.email[0]} />}
                    </div>

                    {role === 'ADMIN' ? (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        name="password"
                                        autoComplete="off"
                                        type={showPassword ? "text" : "password"}
                                        required={!isEdit}
                                        tabIndex={4}
                                        value={data.password}
                                        onChange={handleChange}
                                        disabled={pending}
                                        placeholder="Password"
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
                                <PasswordChecklist password={data.password} />
                                {state?.errors?.password?.[0] && <InputError message={state.errors.password[0]} />}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">Confirm your password.</Label>
                                <div className="relative">
                                    <Input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        autoComplete="off"
                                        type={showPasswordConfirm ? "text" : "password"}
                                        required={!isEdit}
                                        tabIndex={5}
                                        value={data.password_confirmation}
                                        onChange={handleChange}
                                        disabled={pending}
                                        placeholder="Confirm your password."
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
                        </>
                    ) : (
                        <>
                            <input
                                type="hidden"
                                name="password"
                                value="Default@Pass123!"
                            />

                            <input
                                type="hidden"
                                name="password_confirmation"
                                value="Default@Pass123!"
                            />
                        </>
                    )}

                    {role === 'ADMIN' ? (
                        <div className="grid gap-2">
                            <Label htmlFor="role">Account type</Label>
                            <Select
                                required
                                name="role"
                                value={data.role}
                                onValueChange={(value: UserRole) => setData((prev) => ({ ...prev, role: value }))}
                                disabled={pending}
                            >
                                <SelectTrigger
                                    id="role"
                                    title="Select the account type!"
                                    tabIndex={6}
                                >
                                    <SelectValue placeholder="Account type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {avaliableRoles.map(([value, label]) => (
                                        <SelectItem
                                            key={value}
                                            value={value}
                                        >
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {state?.errors?.role?.[0] && <InputError message={state.errors.role[0]} />}
                        </div>
                    ) : (
                        <input
                            type="hidden"
                            id="role"
                            name="role"
                            value="CLIENT"
                        />
                    )}

                    <Button
                        type="submit"
                        tabIndex={6}
                        disabled={pending || Boolean(imageError)}
                        aria-busy={pending || Boolean(imageError)}
                        className="mt-2 w-full cursor-pointer"
                    >
                        {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        {valueButton}
                    </Button>
                </div>
            </form>
        </div>
    );
}