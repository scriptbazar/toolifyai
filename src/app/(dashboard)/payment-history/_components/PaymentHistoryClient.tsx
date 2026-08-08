'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CreditCard, CheckCircle2, Clock, XCircle, RefreshCw, Sparkles, Download, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Payment } from '@/ai/flows/payment-management.types';
import { getUserPayments } from '@/ai/flows/payment-management';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

interface PaymentHistoryClientProps {
  initialPayments: Payment[];
}

export function PaymentHistoryClient({ initialPayments }: PaymentHistoryClientProps) {
  const { user, loading: authLoading } = useAuth();
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [loading, setLoading] = useState(false);

  const fetchUserRealPayments = async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const realData = await getUserPayments(user.uid);
      setPayments(realData);
    } catch (err) {
      console.error("Error fetching user real payment history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.uid) return;

    import('@/lib/firebase').then(({ db }) => {
      import('firebase/firestore').then(({ collection, query, where, onSnapshot, Timestamp }) => {
        const q = query(collection(db, 'payments'), where('userId', '==', user.uid));
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const userPayments: Payment[] = snapshot.docs.map(doc => {
            const data = doc.data();
            let dateIso = new Date().toISOString();
            if (data.date || data.createdAt || data.timestamp) {
              const rawDate = data.date || data.createdAt || data.timestamp;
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
              transactionId: data.transactionId || doc.id,
              userId: data.userId || user.uid,
              userName: data.userName || user.displayName || 'Member',
              userEmail: data.userEmail || user.email || '',
              plan: data.plan || data.planId || 'Pro Subscription',
              amount: typeof data.amount === 'number' ? data.amount : parseFloat(data.amount || '0') || 0,
              status: (data.status as Payment['status']) || 'Completed',
              date: dateIso,
              paymentMethod: data.paymentMethod || data.gateway || 'Card / Online',
            };
          });

          userPayments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setPayments(userPayments);
          setLoading(false);
        }, (error) => {
          console.error("User payments onSnapshot error:", error);
          setLoading(false);
        });

        return () => unsubscribe();
      });
    });
  }, [user?.uid]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
        return (
          <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-semibold">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Completed
          </Badge>
        );
      case 'Pending':
        return (
          <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 font-semibold">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-muted-foreground">
            {status}
          </Badge>
        );
    }
  };

  const handleDownloadPdf = async (payment: Payment) => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF();
      
      // Header
      doc.setFillColor(30, 27, 75);
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('ToolifyAI', 14, 22);

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('PAYMENT RECEIPT & INVOICE SLIP', 14, 32);

      // Receipt Metadata
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Receipt Details:', 14, 52);

      doc.setFont('helvetica', 'normal');
      doc.text(`Transaction ID: ${payment.transactionId}`, 14, 60);
      doc.text(`Date & Time: ${new Date(payment.date).toLocaleString()}`, 14, 67);
      doc.text(`Payment Gateway: ${payment.paymentMethod || 'Razorpay / Card'}`, 14, 74);
      doc.text(`Payment Status: ${payment.status}`, 14, 81);

      doc.setFont('helvetica', 'bold');
      doc.text('Billed To:', 120, 52);
      doc.setFont('helvetica', 'normal');
      doc.text(`Name: ${payment.userName || user?.displayName || 'Valued Customer'}`, 120, 60);
      doc.text(`Email: ${payment.userEmail || user?.email || 'Registered User'}`, 120, 67);

      // Invoice Table
      autoTable(doc, {
        startY: 92,
        head: [['Plan / Item Description', 'Gateway', 'Billing Status', 'Total Amount']],
        body: [
          [
            payment.plan || 'Pro Membership Plan',
            payment.paymentMethod || 'Online Payment',
            payment.status.toUpperCase(),
            `$${payment.amount.toFixed(2)} USD`
          ]
        ],
        headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 6 },
      });

      const finalY = (doc as any).lastAutoTable?.finalY || 130;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total Amount Paid: $${payment.amount.toFixed(2)} USD`, 140, finalY + 15);

      // Footer
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text('Thank you for choosing ToolifyAI! For support or inquiries, contact support@toolifyai.com', 14, 280);

      doc.save(`ToolifyAI_Receipt_${payment.transactionId}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Payment History
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Firestore Sync
            </span>
          </h1>
          <p className="text-muted-foreground mt-1">
            View your real-time past transactions and download official payment receipt slips.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchUserRealPayments} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Payments
        </Button>
      </div>

      <Card className="border border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Receipt className="h-5 w-5 text-indigo-500" />
            Billing & Payment Logs
          </CardTitle>
          <CardDescription>A complete history of subscription invoices and payment receipt slips.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan / Description</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Receipt Slip</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || authLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-36" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : payments.length > 0 ? (
                payments.map((payment) => (
                  <TableRow key={payment.transactionId} className="hover:bg-muted/40 transition-colors">
                    <TableCell className="font-semibold text-foreground text-sm">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span>{payment.plan || 'Pro Subscription'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {payment.transactionId}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {payment.paymentMethod || 'Razorpay / Card'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(payment.date).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(payment.status)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-base text-foreground">
                      ${payment.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => handleDownloadPdf(payment)} className="h-8 px-2.5 text-xs">
                        <Download className="h-3.5 w-3.5 mr-1.5 text-indigo-500" />
                        Download Slip
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground text-sm">
                    No payment records found for your account yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
