

import { getUserMedia } from '@/ai/flows/user-activity';
import { MyMediaClient } from './_components/MyMediaClient';
import { verifySessionOrToken } from '@/lib/firebase-admin-auth';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function MyMediaPage() {
    let uid = '';
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get('session')?.value || '';
        const decodedClaims = await verifySessionOrToken(session);
        if (decodedClaims) {
            uid = decodedClaims.uid;
        }
    } catch (error) {
        console.error("Error getting user session:", error);
    }
    
    const initialMedia = uid ? await getUserMedia(uid) : [];

    return (
        <MyMediaClient initialMedia={initialMedia} />
    );
}
