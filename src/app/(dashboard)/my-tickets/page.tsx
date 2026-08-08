

export const dynamic = 'force-dynamic';

import { getTicketsByUser } from '@/ai/flows/ticket-management';
import { MyTicketsClient } from './_components/MyTicketsClient';
import { verifySessionOrToken } from '@/lib/firebase-admin-auth';
import { cookies } from 'next/headers';

export default async function MyTicketsPage() {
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
    
    const initialTickets = uid ? await getTicketsByUser(uid) : [];
    
    return (
        <MyTicketsClient initialTickets={initialTickets} />
    );
}
