'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, Loader2, CreditCard, KeyRound, ShieldCheck, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSettings, updateSettings } from '@/ai/flows/settings-management';
import { clearCache } from '@/ai/flows/utility-actions';
import type { PaymentSettings } from '@/ai/flows/settings-management.types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const initialSettings: PaymentSettings = {
  paypal: { isEnabled: false, name: 'PayPal', clientId: '', clientSecret: '', mode: 'sandbox' },
  razorpay: { isEnabled: false, name: 'Razorpay', keyId: '', keySecret: '' },
  cashfree: { isEnabled: false, name: 'Cashfree', appId: '', secretKey: '', mode: 'sandbox' },
  payu: { isEnabled: false, name: 'PayU', merchantKey: '', merchantSalt: '', mode: 'test' },
  phonepe: { isEnabled: false, name: 'PhonePe', merchantId: '', saltKey: '', saltIndex: '1', mode: 'uat' },
};

export default function PaymentSettingsPage() {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchSettings() {
      setLoading(true);
      try {
        const appSettings = await getSettings();
        const fetchedPaymentSettings = appSettings.payment || {};
        const mergedSettings: PaymentSettings = {
          paypal: { ...initialSettings.paypal, ...fetchedPaymentSettings.paypal } as any,
          razorpay: { ...initialSettings.razorpay, ...fetchedPaymentSettings.razorpay } as any,
          cashfree: { ...initialSettings.cashfree, ...fetchedPaymentSettings.cashfree } as any,
          payu: { ...initialSettings.payu, ...fetchedPaymentSettings.payu } as any,
          phonepe: { ...initialSettings.phonepe, ...fetchedPaymentSettings.phonepe } as any,
        };
        setSettings(mergedSettings);
      } catch (error) {
        console.error('Failed to fetch settings:', error);
        toast({
          title: 'Error',
          description: 'Could not load payment settings.',
          variant: 'destructive',
        });
        setSettings(initialSettings);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, [toast]);
  
  const handleInputChange = (gateway: keyof PaymentSettings, field: string, value: string | boolean) => {
    setSettings(prev => {
      if (!prev) return null;
      const newSettings = { ...prev };
      (newSettings[gateway] as any)[field] = value;
      return newSettings;
    });
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await updateSettings({ payment: settings });
      await clearCache();
      toast({
        title: 'Credentials Saved & Live!',
        description: 'Payment Gateway credentials and settings have been updated and are now live for processing payments.',
      });
    } catch (error: any) {
      console.error('Failed to save settings:', error);
      toast({
        title: 'Error',
        description: error.message || 'Could not save settings.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderGatewayCard = (
    gatewayKey: keyof PaymentSettings,
    title: string,
    subtitle: string,
    fields: { id: string; label: string; type?: string; placeholder?: string }[],
    modeOptions?: { value: string; label: string }[]
  ) => {
    const gatewaySettings = settings ? settings[gatewayKey] : null;

    return (
      <Card className="border-2 transition-all hover:border-primary/40 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between p-5 pb-4 border-b">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg font-bold">{title}</CardTitle>
              {gatewaySettings?.isEnabled ? (
                <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold gap-1 px-2.5">
                  <Zap className="h-3 w-3 fill-current" /> Live
                </Badge>
              ) : (
                <Badge variant="outline" className="text-muted-foreground">Disabled</Badge>
              )}
            </div>
            <CardDescription className="text-xs">{subtitle}</CardDescription>
          </div>
          <Switch
            checked={gatewaySettings?.isEnabled || false}
            onCheckedChange={(checked) => handleInputChange(gatewayKey, 'isEnabled', checked)}
          />
        </CardHeader>

        {gatewaySettings?.isEnabled && (
          <CardContent className="space-y-4 p-5 pt-4">
            {fields.map(field => (
              <div key={field.id} className="space-y-1.5">
                <Label htmlFor={`${gatewayKey}-${field.id}`} className="text-xs font-semibold">{field.label}</Label>
                <Input
                  id={`${gatewayKey}-${field.id}`}
                  type={field.type || 'text'}
                  placeholder={field.placeholder || `Enter your ${field.label}`}
                  value={(gatewaySettings as any)?.[field.id] || ''}
                  onChange={(e) => handleInputChange(gatewayKey, field.id, e.target.value)}
                  className="h-10 text-sm"
                />
              </div>
            ))}

            {modeOptions && (
              <div className="space-y-1.5 pt-1">
                <Label className="text-xs font-semibold">Environment Mode</Label>
                <Select
                  value={(gatewaySettings as any)?.mode || modeOptions[0].value}
                  onValueChange={(value) => handleInputChange(gatewayKey, 'mode', value)}
                >
                  <SelectTrigger className="h-10 text-sm">
                    <SelectValue placeholder="Select mode" />
                  </SelectTrigger>
                  <SelectContent>
                    {modeOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        )}
      </Card>
    );
  };
  
  if (loading || !settings) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-8 w-2/3" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(5)].map((_, i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-black tracking-tight">Payment Gateways &amp; API Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Configure payment gateway credentials for Cashfree, PayU, PhonePe, Razorpay, and PayPal. As soon as API details are enabled and saved, payments automatically go Live across the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Cashfree */}
        {renderGatewayCard(
          'cashfree',
          'Cashfree Payments',
          'UPI, Cards, NetBanking & Wallets in India',
          [
            { id: 'appId', label: 'App ID (Client ID)' },
            { id: 'secretKey', label: 'Secret Key', type: 'password' },
          ],
          [
            { value: 'sandbox', label: 'Sandbox (Testing)' },
            { value: 'production', label: 'Production (Live)' },
          ]
        )}

        {/* PayU */}
        {renderGatewayCard(
          'payu',
          'PayU Payments',
          'Seamless payments with PayU India',
          [
            { id: 'merchantKey', label: 'Merchant Key' },
            { id: 'merchantSalt', label: 'Merchant Salt', type: 'password' },
          ],
          [
            { value: 'test', label: 'Test Mode' },
            { value: 'live', label: 'Live Mode' },
          ]
        )}

        {/* PhonePe */}
        {renderGatewayCard(
          'phonepe',
          'PhonePe Payment Gateway',
          'Direct PhonePe UPI & PG checkout',
          [
            { id: 'merchantId', label: 'Merchant ID' },
            { id: 'saltKey', label: 'Salt Key', type: 'password' },
            { id: 'saltIndex', label: 'Salt Index (Default: 1)' },
          ],
          [
            { value: 'uat', label: 'UAT (Testing)' },
            { value: 'production', label: 'Production (Live)' },
          ]
        )}

        {/* Razorpay */}
        {renderGatewayCard(
          'razorpay',
          'Razorpay',
          'Popular Indian payment gateway',
          [
            { id: 'keyId', label: 'Key ID' },
            { id: 'keySecret', label: 'Key Secret', type: 'password' },
          ]
        )}

        {/* PayPal */}
        {renderGatewayCard(
          'paypal',
          'PayPal Global',
          'International payments and subscriptions',
          [
            { id: 'clientId', label: 'Client ID' },
            { id: 'clientSecret', label: 'Client Secret', type: 'password' },
          ],
          [
            { value: 'sandbox', label: 'Sandbox (Testing)' },
            { value: 'live', label: 'Live' },
          ]
        )}
      </div>

      <div className="flex items-center justify-between pt-6 border-t">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>API keys are encrypted &amp; stored securely in Firestore settings database.</span>
        </div>
        <Button onClick={handleSave} disabled={isSaving} size="lg" className="rounded-xl px-8 font-bold shadow-lg shadow-primary/20">
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Payment Settings
        </Button>
      </div>
    </div>
  );
}
