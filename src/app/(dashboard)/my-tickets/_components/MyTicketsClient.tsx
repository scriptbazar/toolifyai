'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Ticket, TicketStatus, TicketPriority } from '@/ai/flows/ticket-management.types';
import { CreateTicketDialog } from '@/components/dashboard/CreateTicketDialog';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { Wifi, WifiOff } from 'lucide-react';

interface MyTicketsClientProps {
  initialTickets?: (Ticket | string)[];
}

export function MyTicketsClient({ initialTickets = [] }: MyTicketsClientProps) {
  const { user } = useAuth();
  const validTickets = initialTickets.filter((t): t is Ticket => typeof t !== 'string');
  const [tickets, setTickets] = useState<Ticket[]>(validTickets);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(collection(db, 'tickets'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const userTickets: Ticket[] = snapshot.docs.map(doc => {
          const data = doc.data();
          
          let lastUpdated: string;
          if (data.lastUpdated instanceof Timestamp) {
            lastUpdated = data.lastUpdated.toDate().toISOString();
          } else if (data.lastUpdated?.seconds) {
            lastUpdated = new Date(data.lastUpdated.seconds * 1000).toISOString();
          } else {
            lastUpdated = new Date().toISOString();
          }

          let createdAt: string;
          if (data.createdAt instanceof Timestamp) {
            createdAt = data.createdAt.toDate().toISOString();
          } else if (data.createdAt?.seconds) {
            createdAt = new Date(data.createdAt.seconds * 1000).toISOString();
          } else {
            createdAt = lastUpdated;
          }

          let expiresAt: string;
          if (data.expiresAt instanceof Timestamp) {
            expiresAt = data.expiresAt.toDate().toISOString();
          } else if (data.expiresAt?.seconds) {
            expiresAt = new Date(data.expiresAt.seconds * 1000).toISOString();
          } else {
            expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
          }

          return {
            id: doc.id,
            subject: data.subject || 'Support Ticket',
            status: (data.status as TicketStatus) || 'Open',
            priority: (data.priority as TicketPriority) || 'Medium',
            createdAt,
            lastUpdated,
            expiresAt,
            userId: data.userId || user.uid,
            user: {
              name: data.user?.name || user.displayName || 'Member',
              email: data.user?.email || user.email || 'user@example.com',
              avatar: data.user?.avatar || user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`,
            },
            messages: Array.isArray(data.messages) ? data.messages : [],
          };
        });

        userTickets.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
        setTickets(userTickets);
        setIsLive(true);
      },
      (error) => {
        console.error('MyTickets onSnapshot error:', error);
        setIsLive(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            My Tickets
            {isLive ? (
              <span className="flex items-center gap-1.5 text-xs font-normal text-emerald-500 whitespace-nowrap">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <Wifi className="h-3 w-3" />
                Live Firestore Sync
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                <WifiOff className="h-3 w-3" /> Connecting...
              </span>
            )}
          </h1>
          <p className="text-muted-foreground">
            Manage and track your support tickets in real-time.
          </p>
        </div>
        <CreateTicketDialog onTicketCreated={(newTicket: any) => setTickets((prev) => [newTicket, ...prev])} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Support History</CardTitle>
          <CardDescription>All your submitted tickets and their statuses.</CardDescription>
        </CardHeader>
        <CardContent>
          {tickets.length > 0 ? (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                  <div>
                    <h3 className="font-semibold">{ticket.subject || 'Support Ticket'}</h3>
                    <p className="text-sm text-muted-foreground">{ticket.messages?.[ticket.messages.length - 1]?.text || 'No message'}</p>
                    <span className="text-xs text-muted-foreground block mt-1">
                      Updated: {new Date(ticket.lastUpdated).toLocaleString()}
                    </span>
                  </div>
                  <Badge variant={ticket.status === 'Open' ? 'destructive' : ticket.status === 'In Progress' ? 'secondary' : 'default'}>
                    {ticket.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">No support tickets found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
