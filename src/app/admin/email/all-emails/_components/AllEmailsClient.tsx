'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { type EmailLog } from '@/ai/flows/send-email';
import { Mail, Search, Copy, Eye, Inbox, Send, Ban, XCircle, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDesc,
} from "@/components/ui/dialog";
import { Skeleton } from '@/components/ui/skeleton';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, Timestamp } from 'firebase/firestore';

interface AllEmailsClientProps {
  initialEmails?: EmailLog[];
  onLiveChange?: (live: boolean) => void;
}

type TabType = 'all' | 'sent' | 'delivered' | 'opened' | 'blocked' | 'failed';

export function AllEmailsClient({ initialEmails = [], onLiveChange }: AllEmailsClientProps) {
  const [emails, setEmails] = useState<EmailLog[]>(initialEmails);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const isFirstLoad = useRef(true);
  const prevIds = useRef<Set<string>>(new Set());

  // ── Real-time Firestore listener for emailLog ─────────────────────────────
  useEffect(() => {
    const q = query(collection(db, 'emailLog'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const incoming: EmailLog[] = snapshot.docs.map(doc => {
          const data = doc.data();
          const rawDate = data.date || data.timestamp || data.createdAt;
          let dateIso = new Date().toISOString();
          if (rawDate) {
            if (rawDate instanceof Timestamp) {
              dateIso = rawDate.toDate().toISOString();
            } else if (rawDate.seconds) {
              dateIso = new Date(rawDate.seconds * 1000).toISOString();
            } else {
              const parsed = new Date(rawDate);
              if (!isNaN(parsed.getTime())) dateIso = parsed.toISOString();
            }
          }

          return {
            id: doc.id,
            to: data.recipient || data.to || 'User',
            recipient: data.recipient || data.to || 'User',
            subject: data.subject || 'Email Notification',
            status: data.status || 'sent',
            timestamp: dateIso,
            date: dateIso,
          };
        });

        // Sort descending by date
        incoming.sort((a, b) => new Date(b.date || b.timestamp).getTime() - new Date(a.date || a.timestamp).getTime());

        // Detect new emails sent real-time
        if (!isFirstLoad.current) {
          const freshIds = new Set<string>();
          incoming.forEach(e => {
            if (!prevIds.current.has(e.id)) {
              freshIds.add(e.id);
            }
          });

          if (freshIds.size > 0) {
            setNewIds(prev => new Set([...prev, ...freshIds]));
            toast({
              title: '📧 New Email Sent!',
              description: `${freshIds.size} new email log${freshIds.size > 1 ? 's' : ''} recorded in real-time.`,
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

        prevIds.current = new Set(incoming.map(e => e.id));
        isFirstLoad.current = false;
        setEmails(incoming);
        setLoading(false);
        onLiveChange?.(true);
      },
      (error) => {
        console.error('emailLog onSnapshot error:', error);
        setLoading(false);
        onLiveChange?.(false);
      }
    );

    return () => unsubscribe();
  }, [toast, onLiveChange]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 hover:bg-blue-100"><Send className="mr-1 h-3 w-3"/>Sent</Badge>;
      case 'delivered':
        return <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 hover:bg-green-100"><Inbox className="mr-1 h-3 w-3"/>Delivered</Badge>;
      case 'opened':
        return <Badge variant="default" className="bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 hover:bg-purple-100"><Eye className="mr-1 h-3 w-3"/>Opened</Badge>;
      case 'blocked':
        return <Badge variant="destructive" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300 hover:bg-yellow-100"><Ban className="mr-1 h-3 w-3"/>Blocked</Badge>;
      case 'failed':
        return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3"/>Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      description: `Copied to clipboard: ${text}`,
    });
  };

  const counts = useMemo(() => {
    return {
      all: emails.length,
      sent: emails.filter(e => e.status === 'sent').length,
      delivered: emails.filter(e => e.status === 'delivered').length,
      opened: emails.filter(e => e.status === 'opened').length,
      blocked: emails.filter(e => e.status === 'blocked').length,
      failed: emails.filter(e => e.status === 'failed').length,
    };
  }, [emails]);

  const filteredEmails = useMemo(() => {
    let filtered = emails;
    if (activeTab !== 'all') {
      filtered = filtered.filter(email => email.status === activeTab);
    }
    
    const lowercasedQuery = searchQuery.toLowerCase();
    return filtered.filter(email =>
      (email.subject || '').toLowerCase().includes(lowercasedQuery) ||
      (email.recipient || email.to || '').toLowerCase().includes(lowercasedQuery)
    );
  }, [emails, searchQuery, activeTab]);

  const tabs = [
    { id: 'all', label: 'All Emails', icon: Mail, count: counts.all },
    { id: 'sent', label: 'Sent', icon: Send, count: counts.sent },
    { id: 'delivered', label: 'Delivered', icon: Inbox, count: counts.delivered },
    { id: 'opened', label: 'Opened', icon: Eye, count: counts.opened },
    { id: 'blocked', label: 'Blocked', icon: Ban, count: counts.blocked },
    { id: 'failed', label: 'Failed', icon: XCircle, count: counts.failed },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by subject or recipient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <div className="flex border-b overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              <Badge variant={isActive ? 'default' : 'secondary'} className="ml-1">
                {tab.count}
              </Badge>
            </button>
          );
        })}
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Recipient</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date Sent</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-36" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredEmails.length > 0 ? (
              filteredEmails.map((email) => (
                <TableRow
                  key={email.id}
                  className={
                    newIds.has(email.id)
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-l-4 border-l-emerald-500 transition-colors'
                      : 'transition-colors hover:bg-muted/40'
                  }
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <span>{email.subject}</span>
                      {newIds.has(email.id) && (
                        <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-300">
                          ✦ New
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{email.recipient || email.to}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(email.recipient || email.to)}>
                        <Copy className="h-3 w-3" />
                        <span className="sr-only">Copy email</span>
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(email.status)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {new Date(email.date || email.timestamp || Date.now()).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => { setSelectedEmail(email); setIsPreviewOpen(true); }}>
                      <Eye className="mr-2 h-4 w-4" />
                      Preview
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                  No email logs found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
            <DialogDesc>
              A preview of the email sent to {selectedEmail?.recipient || selectedEmail?.to}.
            </DialogDesc>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Subject</p>
              <p className="text-base font-semibold">{selectedEmail?.subject}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Recipient</p>
              <p className="text-sm">{selectedEmail?.recipient || selectedEmail?.to}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <div className="mt-1">{selectedEmail ? getStatusBadge(selectedEmail.status) : null}</div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Date Sent</p>
              <p className="text-sm">{selectedEmail ? new Date(selectedEmail.date || selectedEmail.timestamp || Date.now()).toLocaleString() : ''}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
