'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Calculator, Download, Share2, Trash2, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSettings } from '@/ai/flows/settings-management';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface RevenueCalculatorUIProps {
    title: string;
    children: React.ReactNode;
    revenue: { daily: number, weekly: number, monthly: number, yearly: number } | null;
    onCalculate: () => void;
    onClear: () => void;
    getShareSummary: () => string;
    pdfBody: (string | number)[][];
    pdfTitle: string;
}

function EarningsChart({ revenue }: { revenue: { daily: number, weekly: number, monthly: number, yearly: number } }) {
  const items = [
    { label: 'Daily', value: revenue.daily, gradient: 'from-indigo-500 to-indigo-600' },
    { label: 'Weekly', value: revenue.weekly, gradient: 'from-purple-500 to-purple-600' },
    { label: 'Monthly', value: revenue.monthly, gradient: 'from-pink-500 to-pink-600' },
    { label: 'Yearly', value: revenue.yearly, gradient: 'from-emerald-500 to-emerald-600' },
  ];

  const maxVal = Math.max(...items.map(i => i.value), 1);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Vertical Bar Chart (Desktop / Tablet) */}
      <div className="hidden sm:flex items-end justify-between gap-6 h-64 px-4 pb-2 border-b border-border/60">
        {items.map((item, idx) => {
          const heightPercent = Math.max(Math.round((item.value / maxVal) * 100), 8);
          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
              <div className="text-xs font-semibold text-foreground opacity-90 group-hover:opacity-100 transition-opacity bg-muted/80 px-2.5 py-1 rounded border shadow-sm whitespace-nowrap">
                {formatCurrency(item.value)}
              </div>
              <div 
                className={`w-full rounded-t-xl bg-gradient-to-t ${item.gradient} transition-all duration-500 shadow-md group-hover:brightness-110`} 
                style={{ height: `${heightPercent}%` }}
              />
              <div className="text-xs font-semibold text-foreground mt-2">{item.label}</div>
              <div className="text-[11px] font-bold text-muted-foreground">{formatCurrency(item.value)}</div>
            </div>
          );
        })}
      </div>

      {/* Horizontal Bar Chart (Mobile) */}
      <div className="flex sm:hidden flex-col gap-4 pt-2">
        {items.map((item, idx) => {
          const widthPercent = Math.max(Math.round((item.value / maxVal) * 100), 10);
          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>{item.label}</span>
                <span className="font-bold text-primary">{formatCurrency(item.value)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-4 overflow-hidden p-0.5">
                <div 
                  className={`h-full bg-gradient-to-r ${item.gradient} transition-all duration-500 rounded-full`}
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RevenueCalculatorUI({
    title,
    children,
    revenue,
    onCalculate,
    onClear,
    getShareSummary,
    pdfBody,
    pdfTitle
}: RevenueCalculatorUIProps) {
  const { toast } = useToast();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  };
  
  const handleDownloadPdf = async () => {
    if (!revenue) return;
    try {
      const settings = await getSettings();
      const siteTitle = settings.general?.siteTitle || 'ToolifyAI';
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Top Primary Header Bar
      doc.setFillColor(79, 70, 229); // #4f46e5 Indigo
      doc.rect(0, 0, pageWidth, 28, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(siteTitle, 14, 15);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(pdfTitle, 14, 22);

      // Date & Ref ID on Top Right
      const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      doc.setFontSize(9);
      doc.text(`Generated: ${dateStr}`, pageWidth - 14, 15, { align: 'right' });
      doc.text(`Ref ID: #${Math.floor(100000 + Math.random() * 900000)}`, pageWidth - 14, 22, { align: 'right' });

      // KPI Section Title
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Estimated Earnings Summary', 14, 38);

      // KPI Summary Cards
      const cardY = 43;
      const cardWidth = (pageWidth - 28 - 18) / 4;
      const cardHeight = 22;

      const kpis = [
        { label: 'Daily', val: formatCurrency(revenue.daily), color: [99, 102, 241] },
        { label: 'Weekly', val: formatCurrency(revenue.weekly), color: [168, 85, 247] },
        { label: 'Monthly', val: formatCurrency(revenue.monthly), color: [236, 72, 153] },
        { label: 'Yearly', val: formatCurrency(revenue.yearly), color: [16, 185, 129] },
      ];

      kpis.forEach((kpi, i) => {
        const x = 14 + i * (cardWidth + 6);
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(x, cardY, cardWidth, cardHeight, 2, 2, 'F');
        doc.setFillColor(kpi.color[0], kpi.color[1], kpi.color[2]);
        doc.roundedRect(x, cardY, cardWidth, 2, 1, 1, 'F');

        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(kpi.label, x + 4, cardY + 9);

        doc.setFontSize(9.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
        doc.text(kpi.val, x + 4, cardY + 17);
      });

      // Inputs Table
      (doc as any).autoTable({
        startY: 72,
        head: [['Calculation Parameter', 'Input Value']],
        body: pdfBody,
        theme: 'grid',
        headStyles: {
          fillColor: [79, 70, 229],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9.5,
          cellPadding: 5,
        },
        bodyStyles: {
          fontSize: 9,
          textColor: [51, 65, 85],
          cellPadding: 4.5,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        margin: { left: 14, right: 14 },
      });

      const finalY1 = (doc as any).autoTable.previous.finalY;

      // Revenue Breakdown Table
      (doc as any).autoTable({
        startY: finalY1 + 8,
        head: [['Revenue Period', 'Projected Earnings (USD)']],
        body: [
          ['Daily Revenue', formatCurrency(revenue.daily)],
          ['Weekly Revenue', formatCurrency(revenue.weekly)],
          ['Monthly Revenue', formatCurrency(revenue.monthly)],
          ['Annual Revenue (Yearly)', formatCurrency(revenue.yearly)],
        ],
        theme: 'grid',
        headStyles: {
          fillColor: [15, 23, 42],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9.5,
          cellPadding: 5,
        },
        bodyStyles: {
          fontSize: 9,
          textColor: [51, 65, 85],
          cellPadding: 4.5,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          1: { fontStyle: 'bold', halign: 'right' },
        },
        margin: { left: 14, right: 14 },
      });

      // Bottom Footer Banner
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setDrawColor(226, 232, 240);
      doc.line(14, pageHeight - 15, pageWidth - 14, pageHeight - 15);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('Generated by ToolifyAI Smart Toolkit | www.toolifyai.com', 14, pageHeight - 9);
      doc.text('Page 1 of 1', pageWidth - 14, pageHeight - 9, { align: 'right' });

      doc.save(`${pdfTitle.toLowerCase().replace(/\s/g, '-')}-${Date.now()}.pdf`);
      toast({ title: 'PDF Report Downloaded!', description: 'Your executive PDF revenue report has been generated and saved.' });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({ title: 'Error generating PDF', variant: 'destructive' });
    }
  };
  
  const handleShare = (platform: 'whatsapp' | 'email' | 'telegram') => {
      const summary = getShareSummary();
      if (!summary) return;

      if (platform === 'whatsapp') {
          const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(summary)}`;
          window.open(whatsappUrl, '_blank');
      } else if (platform === 'email') {
          const subject = title;
          const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary.replace(/\*/g, ''))}`;
          window.location.href = mailtoUrl;
      } else if (platform === 'telegram') {
          const telegramUrl = `https://t.me/share/url?url=https://toolifyai.com&text=${encodeURIComponent(summary)}`;
          window.open(telegramUrl, '_blank');
      }
  };

  return (
    <div className="space-y-6">
      {children}
      <div className="flex gap-2">
        <Button onClick={onCalculate} className="w-full">
            <Calculator className="mr-2 h-4 w-4" /> Calculate Revenue
        </Button>
        {revenue !== null && (
            <Button onClick={onClear} variant="destructive" className="w-full">
                <Trash2 className="mr-2 h-4 w-4" /> Clear
            </Button>
        )}
      </div>

      {revenue !== null && (
        <div className="space-y-6">
            <Card className="text-center">
                <CardHeader><CardTitle>Estimated Revenue</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-muted rounded-lg"><p className="text-sm text-muted-foreground">Daily</p><p className="text-2xl font-bold text-primary">{formatCurrency(revenue.daily)}</p></div>
                    <div className="p-4 bg-muted rounded-lg"><p className="text-sm text-muted-foreground">Weekly</p><p className="text-2xl font-bold text-primary">{formatCurrency(revenue.weekly)}</p></div>
                    <div className="p-4 bg-muted rounded-lg"><p className="text-sm text-muted-foreground">Monthly</p><p className="text-2xl font-bold text-primary">{formatCurrency(revenue.monthly)}</p></div>
                    <div className="p-4 bg-muted rounded-lg"><p className="text-sm text-muted-foreground">Yearly</p><p className="text-2xl font-bold text-primary">{formatCurrency(revenue.yearly)}</p></div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-indigo-500" />
                        Earnings Visualization
                    </CardTitle>
                    <CardDescription>A visual representation of your estimated earnings over time.</CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                    <EarningsChart revenue={revenue} />
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Share2/>Share or Download</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                    <Button variant="outline" className="w-full" onClick={handleDownloadPdf}><Download className="mr-2 h-4 w-4" /> Download PDF Report</Button>
                    <Button variant="outline" className="w-full" onClick={() => handleShare('whatsapp')}><svg viewBox="0 0 24 24" fill="currentColor" className="mr-2 h-4 w-4"><path d="m12.04 2-5.46 9.55v.01h10.91c-2.73-4.72-5.45-9.55-5.45-9.56zm0 0c5.46 0 9.91 4.45 9.91 9.91s-4.45 9.91-9.91 9.91-9.91-4.45-9.91-9.91S6.58 2 12.04 2zM16.4 15.2c-.17-.08-1-.49-1.15-.55s-.27-.08-.39.08-.44.55-.54.66-.2.13-.37.04-1.15-.42-2.19-1.34c-.81-.72-1.36-1.61-1.52-1.88s.14-.42.21-.54.17-.27.26-.4.03-.22.06-.36-.02-.27-.06-.36-1-2.4-1.37-3.29c-.36-.85-.73-.73-.99-.74h-.27c-.22 0-.58.08-.89.36s-1.04 1.01-1.04 2.47c0 1.46 1.06 2.87 1.21 3.07s2.07 3.16 5.02 4.43c.7.3 1.25.48 1.68.61s.88.21 1.32.18c.55-.07 1.66-.68 1.9-1.33s.23-1.21.16-1.33c-.07-.12-.25-.2-.42-.28z"/></svg>Share on WhatsApp</Button>
                    <Button variant="outline" className="w-full" onClick={() => handleShare('telegram')}><svg viewBox="0 0 24 24" fill="currentColor" className="mr-2 h-4 w-4"><path d="m9.417 15.181-.397 5.584c.568 0 .814-.244 1.109-.537l2.663-2.545 5.518 4.041c1.012.564 1.725.267 1.998-.931L23.43 3.662c.272-1.21-.488-1.699-1.262-1.428L1.125 8.818c-1.21.49-1.201 1.161-.224 1.445l4.163 1.297 9.876-6.215c.482-.3.923-.142.533.193z"/></svg>Share on Telegram</Button>
                    <Button variant="outline" className="w-full" onClick={() => handleShare('email')}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="mr-2 h-4 w-4"><path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6zm-2 0-8 5-8-5h16zm0 12H4V8l8 5 8-5v10z"/></svg>Share via Email</Button>
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  );
}
