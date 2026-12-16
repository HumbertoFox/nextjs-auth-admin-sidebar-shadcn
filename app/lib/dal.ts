import 'server-only';
import { cache } from 'react';
import { verifySession } from '@/app/lib/session';
import { userRepository } from '@/app/lib/userrepositorys';
import { UserDetailsProps } from '@/app/types';

export const getUser = cache(async () => {
    const session = await verifySession();
    if (!session) return null;

    try {
        const user = await userRepository.findPublicById(session.userId);

        if (!user) return null;

        return user as UserDetailsProps;
    } catch (error) {
        console.log('Failed to fetch user', error);
        return null;
    };
})