'use client';

import { useEffect, useState, Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowRight, Loader2, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { 
    capturePayPalOrder,
    verifyRazorpayPayment,
} from '@/ai/flows/payment-management';

function PaymentSuccessContent() {
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const processPayment = async () => {
            const paypalToken = searchParams.get('token');
            const razorpayPaymentId = searchParams.get('razorpay_payment_id');
            const razorpayOrderId = searchParams.get('razorpay_order_id');
            const razorpaySignature = searchParams.get('razorpay_signature');

            try {
                if (paypalToken) {
                    toast({ title: 'Processing PayPal Payment...', description: 'Please wait.' });
                    const result = await capturePayPalOrder(paypalToken);
                    if (result.success) {
                        setStatus('success');
                        toast({ title: 'Success!', description: result.message });
                    } else {
                        throw new Error(result.message);
                    }
                } else if (razorpayPaymentId && razorpayOrderId && razorpaySignature) {
                    toast({ title: 'Verifying Razorpay Payment...', description: 'Please wait.' });
                    const result = await verifyRazorpayPayment({
                        razorpay_payment_id: razorpayPaymentId,
                        razorpay_order_id: razorpayOrderId,
                        razorpay_signature: razorpaySignature,
                    });
                     if (result.success) {
                        setStatus('success');
                        toast({ title: 'Success!', description: result.message });
                    } else {
                        throw new Error(result.message);
                    }
                } else {
                     setStatus('success');
                }
            } catch (err: any) {
                console.error("Payment processing error:", err);
                setStatus('error');
                setErrorMessage(err.message || 'Failed to complete payment processing.');
                toast({
                    title: 'Payment Error',
                    description: err.message || 'Failed to complete payment processing.',
                    variant: 'destructive',
                });
            }
        };

        processPayment();
    }, [searchParams, toast]);

    if (status === 'loading') {
        return (
            <div className="container max-w-2xl py-12 text-center">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-center gap-2">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            Processing Your Payment...
                        </CardTitle>
                        <CardDescription>
                            Please do not close this window or navigate away.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    if (status === 'error') {
         return (
            <div className="container max-w-2xl py-12 text-center">
                <Card>
                    <CardHeader>
                         <CardTitle className="flex items-center justify-center gap-2 text-destructive">
                            <AlertTriangle className="h-6 w-6" />
                            Payment Verification Failed
                        </CardTitle>
                        <CardDescription>
                            {errorMessage || "We couldn't verify your payment details."}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            If you believe this is an error or if money was deducted from your account, please contact our support team immediately.
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button asChild variant="outline">
                                <Link href="/support">Contact Support</Link>
                            </Button>
                            <Button asChild>
                                <Link href="/pricing">Try Again</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

  return (
    <div className="container max-w-2xl py-12 text-center">
        <Card>
            <CardHeader>
                <CardTitle className="flex flex-col items-center gap-4 text-green-600">
                    <CheckCircle2 className="h-16 w-16" />
                    <span className="text-3xl font-bold">Payment Successful!</span>
                </CardTitle>
                <CardDescription className="text-lg">
                    Thank you for your purchase. Your subscription is now active.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <p className="text-muted-foreground">
                    You can now access all the features of your new plan. An email with your receipt has been sent.
                </p>
                <Button asChild size="lg" className="mt-6">
                    <Link href="/dashboard">
                        Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="container max-w-2xl py-12 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
