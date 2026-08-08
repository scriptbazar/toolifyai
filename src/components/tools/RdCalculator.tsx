'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Calculator } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { SimplePieChart } from '@/components/common/SimplePieChart';

interface RdResult {
    principal: number;
    totalInterest: number;
    maturityAmount: number;
}

export function RdCalculator() {
    const [monthlyInvestment, setMonthlyInvestment] = useState('5000');
    const [rate, setRate] = useState('6.8');
    const [tenure, setTenure] = useState('5');
    const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');
    const [result, setResult] = useState<RdResult | null>(null);
    const { toast } = useToast();

    const calculateRd = () => {
        const P = parseFloat(monthlyInvestment);
        const R = parseFloat(rate);
        let N = parseFloat(tenure);

        if (isNaN(P) || P <= 0 || isNaN(R) || R <= 0 || isNaN(N) || N <= 0) {
            toast({ title: 'Invalid Input', description: 'Please enter valid positive numbers for all fields.', variant: 'destructive' });
            return;
        }

        if (tenureUnit === 'years') {
            N = N * 12;
        }

        // RD Maturity Formula: M = P * N + P * N(N+1)/2 * (R/1200)
        const maturityAmount = P * N + (P * N * (N + 1) / 2) * (R / 1200);
        const principal = P * N;
        const totalInterest = maturityAmount - principal;

        setResult({
            principal,
            totalInterest,
            maturityAmount,
        });
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
    };

    const pieChartData = result ? [
        { name: 'Total Investment', value: result.principal, color: '#8b5cf6' },
        { name: 'Interest Earned', value: result.totalInterest, color: '#06b6d4' },
    ] : [];

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader><CardTitle>RD Calculator Inputs</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Monthly Investment (₹)</Label><Input type="number" value={monthlyInvestment} onChange={e => setMonthlyInvestment(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Annual Interest Rate (%)</Label><Input type="number" value={rate} onChange={e => setRate(e.target.value)} /></div>
                    <div className="space-y-2">
                        <Label>Tenure</Label>
                        <div className="flex gap-2">
                            <Input type="number" value={tenure} onChange={e => setTenure(e.target.value)} />
                            <Select value={tenureUnit} onValueChange={(val) => setTenureUnit(val as any)}>
                                <SelectTrigger className="w-[120px]"><SelectValue/></SelectTrigger>
                                <SelectContent><SelectItem value="years">Years</SelectItem><SelectItem value="months">Months</SelectItem></SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Button onClick={calculateRd} className="w-full"><Calculator className="mr-2 h-4 w-4"/>Calculate Maturity</Button>
            {result && (
                <Card><CardHeader><CardTitle>Maturity Details</CardTitle></CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="space-y-3">
                             <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm text-muted-foreground">Total Investment</span><span className="font-bold">{formatCurrency(result.principal)}</span></div>
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm text-muted-foreground">Interest Earned</span><span className="font-bold text-primary">{formatCurrency(result.totalInterest)}</span></div>
                            <div className="p-4 bg-primary/10 rounded-lg text-center"><p className="text-sm">Maturity Amount</p><p className="text-3xl font-bold text-primary">{formatCurrency(result.maturityAmount)}</p></div>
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
