'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Calculator } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Slider } from '../ui/slider';
import { SimplePieChart } from '@/components/common/SimplePieChart';

interface NpsResult {
    totalInvestment: number;
    interestEarned: number;
    totalCorpus: number;
    lumpsumAmount: number;
    annuityAmount: number;
    monthlyPension: number;
}

export function NpsCalculator() {
    const [monthlyContribution, setMonthlyContribution] = useState('5000');
    const [currentAge, setCurrentAge] = useState('25');
    const [retirementAge, setRetirementAge] = useState('60');
    const [expectedReturn, setExpectedReturn] = useState('10');
    const [annuityAllocation, setAnnuityAllocation] = useState(40); // min 40%
    const [annuityRate, setAnnuityRate] = useState('6');
    const [result, setResult] = useState<NpsResult | null>(null);
    const { toast } = useToast();

    const calculateNPS = () => {
        const P = parseFloat(monthlyContribution);
        const age = parseInt(currentAge, 10);
        const retAge = parseInt(retirementAge, 10);
        const r = (parseFloat(expectedReturn) / 100) / 12;
        const annRate = parseFloat(annuityRate) / 100;

        if (isNaN(P) || P <= 0 || isNaN(age) || isNaN(retAge) || age >= retAge) {
            toast({ title: 'Invalid Input', description: 'Retirement age must be greater than current age.', variant: 'destructive' });
            return;
        }

        const n = (retAge - age) * 12;
        const totalCorpus = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
        const totalInvestment = P * n;
        const interestEarned = totalCorpus - totalInvestment;

        const annuityAmount = totalCorpus * (annuityAllocation / 100);
        const lumpsumAmount = totalCorpus - annuityAmount;
        const monthlyPension = (annuityAmount * annRate) / 12;

        setResult({
            totalInvestment,
            interestEarned,
            totalCorpus,
            lumpsumAmount,
            annuityAmount,
            monthlyPension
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
                <CardHeader><CardTitle>NPS Calculator Inputs</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Monthly Contribution (₹)</Label><Input type="number" value={monthlyContribution} onChange={e => setMonthlyContribution(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Expected Return Rate (% p.a.)</Label><Input type="number" value={expectedReturn} onChange={e => setExpectedReturn(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Current Age</Label><Input type="number" value={currentAge} onChange={e => setCurrentAge(e.target.value)} /></div>
                    <div className="space-y-2"><Label>Retirement Age</Label><Input type="number" value={retirementAge} onChange={e => setRetirementAge(e.target.value)} /></div>
                    <div className="space-y-2">
                        <Label>Annuity Allocation: {annuityAllocation}%</Label>
                        <Slider value={[annuityAllocation]} onValueChange={([val]) => setAnnuityAllocation(val)} min={40} max={100} step={5} />
                    </div>
                     <div className="space-y-2">
                        <Label>Annuity Rate (%)</Label>
                        <Input type="number" value={annuityRate} onChange={e => setAnnuityRate(e.target.value)} />
                    </div>
                </CardContent>
            </Card>
            <Button onClick={calculateNPS} className="w-full"><Calculator className="mr-2 h-4 w-4"/>Calculate NPS Corpus</Button>
            {result && (
                 <Card>
                    <CardHeader><CardTitle>Projected Retirement Funds</CardTitle></CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                         <div className="space-y-3">
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm text-muted-foreground">Total Investment</span><span className="font-bold">{formatCurrency(result.totalInvestment)}</span></div>
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm text-muted-foreground">Interest Earned</span><span className="font-bold">{formatCurrency(result.interestEarned)}</span></div>
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm font-bold text-primary">Total Corpus</span><span className="text-xl font-bold text-primary">{formatCurrency(result.totalCorpus)}</span></div>
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm text-muted-foreground">Lumpsum at Retirement</span><span className="font-bold">{formatCurrency(result.lumpsumAmount)}</span></div>
                            <div className="p-3 bg-muted rounded-lg flex justify-between items-center"><span className="text-sm font-bold text-primary">Est. Monthly Pension</span><span className="text-xl font-bold text-primary">{formatCurrency(result.monthlyPension)}</span></div>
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
