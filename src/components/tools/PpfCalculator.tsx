'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Calculator, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SimplePieChart } from '@/components/common/SimplePieChart';

interface PpfResult {
    totalInvestment: number;
    interestEarned: number;
    maturityValue: number;
}

export function PpfCalculator() {
    const [yearlyInvestment, setYearlyInvestment] = useState('150000');
    const [rate, setRate] = useState('7.1');
    const [tenure, setTenure] = useState('15');
    const [result, setResult] = useState<PpfResult | null>(null);
    const { toast } = useToast();

    const calculatePPF = () => {
        const P = parseFloat(yearlyInvestment);
        const r = parseFloat(rate) / 100;
        const n = parseFloat(tenure);

        if (isNaN(P) || P <= 0 || isNaN(r) || r <= 0 || isNaN(n) || n <= 0) {
            toast({ title: 'Invalid Input', description: 'Please enter valid positive numbers for all fields.', variant: 'destructive' });
            return;
        }

        let totalInvestment = 0;
        let totalInterest = 0;
        let currentBalance = 0;

        for (let i = 1; i <= n; i++) {
            currentBalance += P;
            totalInvestment += P;
            const interestForYear = currentBalance * r;
            totalInterest += interestForYear;
            currentBalance += interestForYear;
        }

        setResult({
            totalInvestment,
            interestEarned: totalInterest,
            maturityValue: currentBalance,
        });
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
    };

    const pieChartData = result ? [
        { name: 'Total Investment', value: result.totalInvestment, color: '#8b5cf6' },
        { name: 'Interest Earned', value: result.interestEarned, color: '#06b6d4' },
    ] : [];

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>PPF Calculator Inputs</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2"><Label>Yearly Investment (₹)</Label><Input type="number" value={yearlyInvestment} onChange={e => setYearlyInvestment(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Annual Interest Rate (%)</Label><Input type="number" value={rate} onChange={e => setRate(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Time Period (Years)</Label><Input type="number" value={tenure} onChange={e => setTenure(e.target.value)} /></div>
                </CardContent>
            </Card>
            <Button onClick={calculatePPF} className="w-full"><Calculator className="mr-2 h-4 w-4"/>Calculate Maturity Value</Button>
            {result && (
                <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck/>PPF Maturity Details</CardTitle></CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="space-y-3">
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm text-muted-foreground">Total Investment</span><span className="font-bold">{formatCurrency(result.totalInvestment)}</span></div>
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm text-muted-foreground">Interest Earned</span><span className="font-bold text-primary">{formatCurrency(result.interestEarned)}</span></div>
                            <div className="p-4 bg-primary/10 rounded-lg text-center"><p className="text-sm">Maturity Value</p><p className="text-3xl font-bold text-primary">{formatCurrency(result.maturityValue)}</p></div>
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
