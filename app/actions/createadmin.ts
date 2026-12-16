'use server';

import { put } from '@vercel/blob';
import { createAdminSchema, FormStateCreateAdmin } from '@/app/lib/definitions';
import { createSession } from '@/app/lib/session';
import crypto from 'crypto';
import * as bcrypt from 'bcrypt-ts';
import z from 'zod';
import sharp from 'sharp';
import { userRepository } from '@/app/lib/userrepositorys';
import { regenerateCsrfToken, validateCsrfToken } from '@/app/lib/csrf';
import { MAX_DIMENSION, MAX_FILE_SIZE, MIME_TO_EXT, UserRole } from '@/app/types';
import { redirect } from 'next/navigation';
import { getTransactionClient } from '@/app/lib/db';
import { verificationTokenRepository } from '@/app/lib/verificationtokenrepositorys';
import { hashToken } from '@/app/lib/tokenutils';
import { sendCreatedEmailAccountVerification } from '@/app/lib/mail';

export async function createAdmin(_: FormStateCreateAdmin, formData: FormData): Promise<FormStateCreateAdmin> {
    const csrfToken = formData.get('csrfToken') as string;
    const isValidCsrf = await validateCsrfToken(csrfToken);

    if (!isValidCsrf) return { warning: 'Invalid security token. Please refresh the page and try again.' };

    const validatedFields = createAdminSchema.safeParse({
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        password: formData.get('password') as string,
        password_confirmation: formData.get('password_confirmation') as string,
    });

    const file = formData.get('file') as File | null;

    if (!validatedFields.success) return { errors: z.flattenError(validatedFields.error).fieldErrors };

    const {
        name,
        email,
        password
    } = validatedFields.data;

    if (file && file.size > 0) {
        if (!(file.type in MIME_TO_EXT)) return { errors: { avatar: ['Only JPEG, PNG, or WebP formats are allowed.'] } };
        if (file.size > MAX_FILE_SIZE) return { errors: { avatar: ['The image cannot exceed 512 KB.'] } };

        try {
            const buffer = Buffer.from(await file.arrayBuffer());
            const metadata = await sharp(buffer).metadata();
            const { width, height } = metadata;
            if (!width || !height || width > MAX_DIMENSION || height > MAX_DIMENSION) return { errors: { avatar: [`The image cannot exceed 512x512px. (current: ${width}x${height})`] } };
        } catch {
            return { errors: { avatar: ['Failed to read the image.'] } };
        }
    }

    const client = await getTransactionClient();
    const adminExists = await userRepository.adminExists(client);

    if (adminExists) return { warning: 'An administrator is already registered.' };

    let user: { id: string; role: UserRole } | null = null;

    try {
        await client.query('BEGIN');

        const existingUser = await userRepository.findByEmail(email, client);
        if (existingUser) {
            await client.query('ROLLBACK');
            return { warning: 'Data already registered.' };
        }

        const role: UserRole = 'ADMIN';

        const hashedPassword = await bcrypt.hash(password, 12);

        user = await userRepository.create({
            name,
            email,
            password: hashedPassword,
            role
        }, client);

        await verificationTokenRepository.deleteByIdentifier(email, client);

        const rawToken = crypto.randomBytes(32).toString('hex');
        const expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

        await verificationTokenRepository.create({
            identifier: email,
            token: hashToken(rawToken),
            expires_at
        }, client);

        const encodedEmail = encodeURIComponent(email);
        const verifyLink = `${process.env.NEXT_URL}/verify-email?token=${rawToken}&email=${encodedEmail}`;
        const verifySessionLink = `${process.env.NEXT_URL}/dashboard/settings/verify-email?token=${rawToken}&email=${encodedEmail}`;

        const emailResult = await sendCreatedEmailAccountVerification(email, verifyLink, verifySessionLink);

        if (!emailResult.ok) {
            console.error('Failed to send verification email:', emailResult.error);
            throw new Error('EMAIL_SEND_FAILED');
        }

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');

        if (error instanceof Error && error.message === 'EMAIL_SEND_FAILED') return { warning: 'We could not send the verification email. Please try again later.' };

        console.error(error);

        return { warning: 'Something went wrong. Please try again later.' };
    } finally {
        client.release();
    }

    if (file && file.size > 0) {
        try {
            const extension = MIME_TO_EXT[file.type];
            const blob = await put(`avatars/${user.id}-${crypto.randomUUID()}.${extension}`, file, {
                access: 'public',
            });

            await userRepository.updateAvatar(user.id, blob.url);
        } catch (avatarError) {
            console.error('Failed to upload avatar after user creation:', avatarError);
        }
    }

    const sessionVersion = await userRepository.incrementSessionVersion(user.id);

    await createSession(user.id, user.role, sessionVersion);
    await regenerateCsrfToken();
    redirect('/dashboard');
}