'use server';

import { getUser } from '@/app/lib/dal';
import { deleteUserSchema, FormStateUserDelete } from '@/app/lib/definitions';
import * as bcrypt from 'bcrypt-ts';
import z from 'zod';
import { userRepository } from '@/app/lib/userrepositorys';
import { regenerateCsrfToken, validateCsrfToken } from '@/app/lib/csrf';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function deleteUser(_: FormStateUserDelete, formData: FormData): Promise<FormStateUserDelete> {
    const sessionUser = await getUser();
    if (!sessionUser || !sessionUser?.id) return redirect('/logout');

    const csrfToken = formData.get('csrfToken') as string;
    const isValidCsrf = await validateCsrfToken(csrfToken);
    if (!isValidCsrf) return { message: false };

    const validatedFields = deleteUserSchema.safeParse({ password: formData.get('password') as string });

    if (!validatedFields.success) return { errors: z.flattenError(validatedFields.error).fieldErrors };

    const { password } = validatedFields.data;

    const existingUser = await userRepository.findActiveById(sessionUser.id);

    if (!existingUser) return { message: false };

    const isPasswordCorrect = await bcrypt.compare(password, existingUser.password);

    if (!isPasswordCorrect) return { errors: { password: ['Incorrect password'] } };

    const activeAdmins = await userRepository.countActiveAdmins();

    if (activeAdmins <= 1 && sessionUser.role === 'ADMIN') return { errors: { password: [`It's not possible to delete an ADMIN account when there's only one active account!`] } };

    await userRepository.softDeleteById(sessionUser.id);

    await regenerateCsrfToken();

    revalidatePath('/dashboard/layout');

    return { message: true };
}