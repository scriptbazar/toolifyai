
'use client';

import { useState, useEffect, useMemo, useRef, type FormEvent } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Inbox,
  CircleDotDashed,
  RefreshCw,
  CheckCircle,
  Search,
  Paperclip,
  Send,
  Loader2,
  Save,
  User,
  X,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, Timestamp } from 'firebase/firestore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDesc, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getTickets, addTicketReply, updateTicketDetails } from '@/ai/flows/ticket-management';
import { clearCache } from '@/ai/flows/utility-actions';
import type { Ticket, TicketMessage, TicketPriority, TicketStatus } from '@/ai/flows/ticket-management.types';
import { Skeleton } from '@/components/ui/skeleton';


const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'Open':
        return <Badge variant="destructive">Open</Badge>;
      case 'In Progress':
        return <Badge variant="secondary" className="bg-yellow-500 text-white hover:bg-yellow-600">In Progress</Badge>;
      case 'Closed':
        return <Badge variant="default" className="bg-green-500 hover:bg-green-600">Closed</Badge>;
    }
};

const getPriorityBadge = (priority: TicketPriority) => {
    switch (priority) {
      case 'High':
        return <Badge variant="destructive">High</Badge>;
      case 'Medium':
        return <Badge variant="secondary" className="bg-yellow-500 text-white hover:bg-yellow-600">Medium</Badge>;
      case 'Low':
        return <Badge variant="outline">Low</Badge>;
    }
};


export default function TicketManagementPage() {
  const [activeFilter, setActiveFilter] = useState<TicketStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const isFirstLoad = useRef(true);
  const prevIds = useRef<Set<string>>(new Set());

  // ── Real-time Firestore listener for tickets ──────────────────────────────
  useEffect(() => {
    const q = query(collection(db, 'tickets'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const incoming: Ticket[] = snapshot.docs.map(doc => {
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
            subject: data.subject || 'Support Request',
            status: (data.status as TicketStatus) || 'Open',
            priority: (data.priority as TicketPriority) || 'Medium',
            createdAt,
            lastUpdated,
            expiresAt,
            userId: data.userId || '',
            user: {
              name: data.user?.name || data.userName || 'Member',
              email: data.user?.email || data.userEmail || 'user@example.com',
              avatar: data.user?.avatar || `https://i.pravatar.cc/150?u=${doc.id}`,
            },
            messages: Array.isArray(data.messages) ? data.messages.map((m: any) => ({
              author: m.author || 'user',
              name: m.name || 'User',
              avatar: m.avatar || `https://i.pravatar.cc/150?u=${m.name || 'user'}`,
              text: m.text || '',
              timestamp: typeof m.timestamp === 'string' ? m.timestamp : new Date().toISOString(),
            })) : [],
          };
        });

        // Sort descending by lastUpdated
        incoming.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

        // Detect new tickets
        if (!isFirstLoad.current) {
          const freshIds = new Set<string>();
          incoming.forEach(t => {
            if (!prevIds.current.has(t.id)) {
              freshIds.add(t.id);
            }
          });

          if (freshIds.size > 0) {
            setNewIds(prev => new Set([...prev, ...freshIds]));
            toast({
              title: '🎫 New Ticket Received!',
              description: `${freshIds.size} new support ticket${freshIds.size > 1 ? 's' : ''} submitted in real-time.`,
            });
            setTimeout(() => {
              setNewIds(prev => {
                const next = new Set(prev);
                freshIds.forEach(id => next.delete(id));
                return next;
              });
            }, 8000);
          }
        }

        prevIds.current = new Set(incoming.map(t => t.id));
        isFirstLoad.current = false;
        setTickets(incoming);
        setLoading(false);
        setIsLive(true);

        // Keep currently selected ticket updated with live messages
        if (selectedTicket) {
          const fresh = incoming.find(t => t.id === selectedTicket.id);
          if (fresh) setSelectedTicket(fresh);
        }
      },
      (error) => {
        console.error('tickets onSnapshot error:', error);
        setLoading(false);
        setIsLive(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const tabs: { id: TicketStatus | 'all'; label: string; icon: React.ElementType }[] = [
    { id: 'all', label: 'All', icon: Inbox },
    { id: 'Open', label: 'Open', icon: CircleDotDashed },
    { id: 'In Progress', label: 'In Progress', icon: RefreshCw },
    { id: 'Closed', label: 'Closed', icon: CheckCircle },
  ];
  
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
        const filterMatch = activeFilter === 'all' || ticket.status === activeFilter;
        const searchMatch = ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            ticket.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            ticket.user.email.toLowerCase().includes(searchQuery.toLowerCase());
        return filterMatch && searchMatch;
    });
  }, [tickets, activeFilter, searchQuery]);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    setIsReplying(true);
    try {
        const newReply: TicketMessage = {
            author: 'admin',
            name: 'Admin',
            avatar: 'https://i.pravatar.cc/150?u=admin',
            text: replyText,
            timestamp: new Date().toISOString(),
        };

        await addTicketReply({ ticketId: selectedTicket.id, message: newReply });
        await clearCache();

        let updatedTicket = { ...selectedTicket, messages: [...selectedTicket.messages, newReply] };

        // If ticket is open, move it to in-progress and update its lastUpdated time
        if (updatedTicket.status === 'Open') {
          updatedTicket.status = 'In Progress';
          updatedTicket.lastUpdated = new Date().toISOString();
          await handleTicketUpdate(updatedTicket.id, { status: 'In Progress' });
        } else {
            updatedTicket.lastUpdated = new Date().toISOString();
        }

        setTickets(prev => prev.map(t => t.id === selectedTicket.id ? updatedTicket : t));
        setSelectedTicket(updatedTicket);
        setReplyText('');
        toast({ title: 'Reply Sent & Live!', description: 'Your reply has been added and updated in user panel.' });
    } catch (error: any) {
         toast({ title: 'Error Sending Reply', description: error.message, variant: 'destructive' });
    } finally {
        setIsReplying(false);
    }
  };
  
  const handleTicketUpdate = async (ticketId: string, updates: Partial<{status: TicketStatus, priority: TicketPriority}>) => {
    const originalTickets = [...tickets];
    const updatedTickets = tickets.map(t => t.id === ticketId ? {...t, ...updates, lastUpdated: new Date().toISOString()} : t);
    setTickets(updatedTickets);

    if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket(prev => prev ? {...prev, ...updates} : null);
    }

    try {
        await updateTicketDetails({ ticketId, ...updates });
        await clearCache();
        toast({ title: 'Ticket Updated & Live!', description: 'Changes have been saved and applied to user panel in real time.' });
    } catch (error: any) {
        setTickets(originalTickets); // Revert on error
        toast({ title: 'Update Failed', description: error.message, variant: 'destructive' });
    }
  }

  const handleSaveChanges = async () => {
    if (!selectedTicket) return;
    await handleTicketUpdate(selectedTicket.id, { status: selectedTicket.status, priority: selectedTicket.priority });
  };


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Ticket Management</h1>
        <p className="text-muted-foreground">
          View, manage, and respond to all user support tickets.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            All Tickets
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
          </CardTitle>
          <CardDescription>
            Here are all the support tickets from your users. Tickets are automatically deleted after 30 days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {tabs.map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeFilter === tab.id ? 'default' : 'outline'}
                  onClick={() => setActiveFilter(tab.id)}
                  className="shrink-0"
                >
                  <tab.icon className="mr-2 h-4 w-4" />
                  {tab.label} ({tickets.filter(t => tab.id === 'all' || t.status === tab.id).length})
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-full sm:w-auto"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell>
                  </TableRow>
                ))}
                {!loading && filteredTickets.length > 0 ? (
                    filteredTickets.map((ticket) => (
                        <TableRow
                          key={ticket.id}
                          className={
                            newIds.has(ticket.id)
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 border-l-4 border-l-emerald-500 transition-colors'
                              : 'transition-colors hover:bg-muted/40'
                          }
                        >
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <span>{ticket.subject}</span>
                                {newIds.has(ticket.id) && (
                                  <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-300">
                                    ✦ New
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                                <div>{ticket.user.name}</div>
                                <div className="text-xs text-muted-foreground">{ticket.user.email}</div>
                            </TableCell>
                            <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                            <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                            <TableCell>{new Date(ticket.lastUpdated).toLocaleString()}</TableCell>
                            <TableCell className="text-right">
                               <Dialog onOpenChange={(open) => !open && setSelectedTicket(null)}>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" onClick={() => setSelectedTicket(ticket)}>View/Reply</Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0">
                                    {selectedTicket && (
                                       <>
                                        <DialogHeader className="p-6 pb-4">
                                            <DialogTitle className="flex items-center gap-2">
                                                <span className="text-muted-foreground">[{selectedTicket.id}]</span> 
                                                {selectedTicket.subject}
                                            </DialogTitle>
                                            <DialogDesc>
                                                Opened by {selectedTicket.user.name}
                                            </DialogDesc>
                                        </DialogHeader>
                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-6 pb-6 overflow-hidden flex-1">
                                            <div className="lg:col-span-2 flex flex-col space-y-4 h-full">
                                                <Card className="flex-1 flex flex-col">
                                                    <CardHeader><CardTitle>Conversation</CardTitle></CardHeader>
                                                    <CardContent className="p-0 flex-1">
                                                        <ScrollArea className="h-full px-6">
                                                          <div className="space-y-6 pb-6">
                                                              {selectedTicket.messages.map((message, index) => (
                                                              <div key={index} className={cn("flex items-start gap-4", message.author === 'admin' && 'flex-row-reverse')}>
                                                                  <Avatar>
                                                                      <AvatarImage src={message.avatar} alt={message.name} />
                                                                      <AvatarFallback>{message.name.charAt(0)}</AvatarFallback>
                                                                  </Avatar>
                                                                  <div className={cn("rounded-lg p-4 max-w-xl", message.author === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                                                                      <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                                                                      <p className="text-xs text-right mt-2 opacity-70">{new Date(message.timestamp).toLocaleString()}</p>
                                                                  </div>
                                                              </div>
                                                              ))}
                                                          </div>
                                                        </ScrollArea>
                                                    </CardContent>
                                                </Card>
                                                <Card>
                                                    <CardHeader><CardTitle>Add a Reply</CardTitle></CardHeader>
                                                    <CardContent>
                                                        <form onSubmit={handleReply} className="flex flex-col gap-2">
                                                            <Textarea 
                                                                placeholder="Type your reply here..." 
                                                                className="flex-1"
                                                                value={replyText}
                                                                onChange={(e) => setReplyText(e.target.value)}
                                                            />
                                                            <div className="flex justify-between items-center gap-2">
                                                                <Button type="button" variant="outline" size="icon"><Paperclip className="h-4 w-4"/></Button>
                                                                <Button type="submit" disabled={isReplying || !replyText.trim()}>
                                                                    {isReplying ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}
                                                                    Reply
                                                                </Button>
                                                            </div>
                                                        </form>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                            <div className="lg:col-span-1 flex flex-col space-y-6">
                                                <Card>
                                                    <CardHeader><CardTitle>Ticket Details</CardTitle></CardHeader>
                                                    <CardContent className="space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-muted-foreground">Status</span>
                                                            <Select value={selectedTicket.status} onValueChange={(value: TicketStatus) => setSelectedTicket(t => t ? {...t, status: value} : null)}>
                                                                <SelectTrigger className="w-[180px]">
                                                                    <SelectValue placeholder="Set status" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="Open"><div className="flex items-center"><CircleDotDashed className="mr-2 h-4 w-4"/> Open</div></SelectItem>
                                                                    <SelectItem value="In Progress"><div className="flex items-center"><RefreshCw className="mr-2 h-4 w-4"/> In Progress</div></SelectItem>
                                                                    <SelectItem value="Closed"><div className="flex items-center"><CheckCircle className="mr-2 h-4 w-4"/> Closed</div></SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-muted-foreground">Priority</span>
                                                            <Select value={selectedTicket.priority} onValueChange={(value: TicketPriority) => setSelectedTicket(t => t ? {...t, priority: value} : null)}>
                                                                <SelectTrigger className="w-[180px]">
                                                                    <SelectValue placeholder="Set priority" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="High">High</SelectItem>
                                                                    <SelectItem value="Medium">Medium</SelectItem>
                                                                    <SelectItem value="Low">Low</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                          <DialogClose asChild>
                                                            <Button className="w-full" onClick={handleSaveChanges}><Save className="mr-2 h-4 w-4" />Save Changes</Button>
                                                          </DialogClose>
                                                    </CardContent>
                                                </Card>
                                                <Card>
                                                    <CardHeader><CardTitle>User Information</CardTitle></CardHeader>
                                                    <CardContent className="space-y-2">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar>
                                                            <AvatarImage src={selectedTicket.user.avatar} />
                                                            <AvatarFallback>{selectedTicket.user.name.charAt(0)}</AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-semibold">{selectedTicket.user.name}</p>
                                                            <p className="text-sm text-muted-foreground">{selectedTicket.user.email}</p>
                                                        </div>
                                                    </div>
                                                        <Button variant="outline" className="w-full mt-2" asChild>
                                                            <Link href={`/admin/users/${selectedTicket.userId}`}>
                                                                <User className="mr-2 h-4 w-4"/>View User Profile
                                                            </Link>
                                                        </Button>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        </div>
                                       </>
                                    )}
                                  </DialogContent>
                                </Dialog>
                            </TableCell>
                        </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={6} className="h-48 text-center">
                            No tickets found.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
