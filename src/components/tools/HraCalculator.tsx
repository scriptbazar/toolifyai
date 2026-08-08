'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Calculator } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { SimplePieChart } from '@/components/common/SimplePieChart';

interface HraResult {
  hraExemption: number;
  taxableHra: number;
  totalHra: number;
}

export function HraCalculator() {
  const [basicSalary, setBasicSalary] = useState('500000');
  const [da, setDa] = useState('50000');
  const [hraReceived, setHraReceived] = useState('200000');
  const [rentPaid, setRentPaid] = useState('180000');
  const [isMetro, setIsMetro] = useState('yes');
  const [result, setResult] = useState<HraResult | null>(null);
  const { toast } = useToast();

  const calculateHra = () => {
    const basic = parseFloat(basicSalary);
    const daAmount = parseFloat(da) || 0;
    const hra = parseFloat(hraReceived);
    const rent = parseFloat(rentPaid);

    if (isNaN(basic) || basic < 0 || isNaN(hra) || hra < 0 || isNaN(rent) || rent < 0) {
      toast({ title: 'Invalid Input', description: 'Please enter valid numbers for basic salary, HRA, and rent paid.', variant: 'destructive' });
      return;
    }

    const salary = basic + daAmount;
    
    // HRA Exemption Rules
    const exemption1 = hra;
    const exemption2 = isMetro === 'yes' ? 0.5 * salary : 0.4 * salary;
    const exemption3 = Math.max(0, rent - 0.1 * salary);

    const hraExemption = Math.min(exemption1, exemption2, exemption3);
    
    setResult({
        hraExemption: hraExemption,
        taxableHra: Math.max(0, hra - hraExemption),
        totalHra: hra,
    });
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
  };

  const pieChartData = result ? [
    { name: 'Exempted HRA', value: result.hraExemption, color: '#8b5cf6' },
    { name: 'Taxable HRA', value: result.taxableHra, color: '#06b6d4' },
  ] : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>HRA Exemption Calculator</CardTitle>
          <CardDescription>Calculate your House Rent Allowance tax exemption.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="basic-salary">Basic Salary (Annual)</Label>
              <Input id="basic-salary" type="number" value={basicSalary} onChange={e => setBasicSalary(e.target.value)} placeholder="e.g., 500000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="da">Dearness Allowance (Annual)</Label>
              <Input id="da" type="number" value={da} onChange={e => setDa(e.target.value)} placeholder="e.g., 50000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hra-received">HRA Received (Annual)</Label>
              <Input id="hra-received" type="number" value={hraReceived} onChange={e => setHraReceived(e.target.value)} placeholder="e.g., 200000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rent-paid">Actual Rent Paid (Annual)</Label>
              <Input id="rent-paid" type="number" value={rentPaid} onChange={e => setRentPaid(e.target.value)} placeholder="e.g., 180000" />
            </div>
          </div>
          
          <div className="space-y-2 pt-2">
            <Label>Do you live in a Metro city? (Delhi, Mumbai, Kolkata, Chennai)</Label>
             <RadioGroup value={isMetro} onValueChange={setIsMetro} className="flex gap-4">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="metro-yes" />
                    <Label htmlFor="metro-yes">Yes (50% of Salary)</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="metro-no" />
                    <Label htmlFor="metro-no">No (40% of Salary)</Label>
                </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      <Button onClick={calculateHra} className="w-full">
        <Calculator className="mr-2 h-4 w-4" /> Calculate HRA Exemption
      </Button>

      {result && (
        <Card className="animate-in fade-in-50">
          <CardHeader>
            <CardTitle>Calculation Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
               <div className="p-3 bg-muted rounded-lg flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Exempted HRA (Tax Free)</span>
                <span className="font-bold text-green-500">{formatCurrency(result.hraExemption)}</span>
              </div>
               <div className="p-3 bg-muted rounded-lg flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Taxable HRA</span>
                <span className="font-bold text-red-500">{formatCurrency(result.taxableHra)}</span>
              </div>
              <div className="p-4 bg-primary/10 rounded-lg flex justify-between items-center">
                <span className="text-lg text-primary font-bold">Total HRA Received</span>
                <span className="text-2xl font-bold text-primary">{formatCurrency(result.totalHra)}</span>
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
