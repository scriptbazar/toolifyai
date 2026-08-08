'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Calculator, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SimplePieChart } from '@/components/common/SimplePieChart';

interface MortgageResult {
    monthlyPayment: number;
    totalPayment: number;
    totalInterest: number;
}

export function MortgageCalculator() {
    const [loanAmount, setLoanAmount] = useState('3000000');
    const [interestRate, setInterestRate] = useState('8.5');
    const [loanTerm, setLoanTerm] = useState('20');
    const [result, setResult] = useState<MortgageResult | null>(null);
    const { toast } = useToast();

    const calculateMortgage = () => {
        const P = parseFloat(loanAmount);
        const r = (parseFloat(interestRate) / 100) / 12;
        const n = parseFloat(loanTerm) * 12;

        if (isNaN(P) || P <= 0 || isNaN(r) || r <= 0 || isNaN(n) || n <= 0) {
            toast({ title: 'Invalid Input', description: 'Please enter valid positive numbers for all fields.', variant: 'destructive' });
            return;
        }

        const monthlyPayment = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalPayment = monthlyPayment * n;
        const totalInterest = totalPayment - P;

        setResult({
            monthlyPayment,
            totalPayment,
            totalInterest
        });
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
    };

    const pieChartData = result ? [
        { name: 'Principal Amount', value: parseFloat(loanAmount), color: '#8b5cf6' },
        { name: 'Total Interest', value: result.totalInterest, color: '#06b6d4' },
    ] : [];

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Mortgage Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2"><Label>Loan Amount (₹)</Label><Input type="number" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Annual Interest Rate (%)</Label><Input type="number" value={interestRate} onChange={e => setInterestRate(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Loan Term (Years)</Label><Input type="number" value={loanTerm} onChange={e => setLoanTerm(e.target.value)} /></div>
                </CardContent>
            </Card>
            <Button onClick={calculateMortgage} className="w-full"><Calculator className="mr-2 h-4 w-4"/>Calculate Mortgage</Button>
            {result && (
                <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Home/>Your Mortgage Estimate</CardTitle></CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="space-y-4">
                            <div className="text-center p-4 bg-muted rounded-lg"><p className="text-sm text-muted-foreground">Monthly Payment</p><p className="text-3xl font-bold text-primary">{formatCurrency(result.monthlyPayment)}</p></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="text-center p-3 bg-muted rounded-lg"><p className="text-xs text-muted-foreground">Total Payment</p><p className="font-bold">{formatCurrency(result.totalPayment)}</p></div>
                                <div className="text-center p-3 bg-muted rounded-lg"><p className="text-xs text-muted-foreground">Total Interest</p><p className="font-bold">{formatCurrency(result.totalInterest)}</p></div>
                            </div>
                        </div>
                        <div className="w-full flex items-center justify-center min-h-[260px]">
                            <SimplePieChart data={pieChartData} formatCurrency={formatCurrency} />
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
