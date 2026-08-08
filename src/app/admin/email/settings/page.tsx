

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Eye, EyeOff, Send, Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSettings, updateSettings } from '@/ai/flows/settings-management';
import { clearCache } from '@/ai/flows/utility-actions';
import { sendEmailAction } from '@/ai/flows/send-email';
import type { EmailServerSettings } from '@/ai/flows/settings-management.types';

export default function MailSettingsPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testRecipient, setTestRecipient] = useState('');
  const { toast } = useToast();

  const [mailSettings, setMailSettings] = useState<EmailServerSettings>({
    driver: 'smtp',
    host: '',
    port: 587,
    username: '',
    password: '',
    encryption: 'tls',
    fromName: 'ToolifyAI',
    fromEmail: 'no-reply@toolifyai.com',
    mailgunApiKey: '',
    mailgunDomain: '',
    resendApiKey: '',
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const appSettings = await getSettings();
        if (appSettings.emailServer) {
          setMailSettings(prev => ({ ...prev, ...appSettings.emailServer }));
        }
      } catch (err) {
        console.error('Failed to load email settings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleChange = (field: keyof EmailServerSettings, value: any) => {
    setMailSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSettings({ emailServer: mailSettings });
      await clearCache();
      toast({
        title: 'Settings Saved & Live!',
        description: 'Mail server configuration has been updated and applied to the system.',
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Could not save mail settings.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestMail = async () => {
    if (!testRecipient) {
      toast({
        title: 'Missing Email',
        description: 'Please enter a recipient email address to send test mail.',
        variant: 'destructive',
      });
      return;
    }

    setIsSendingTest(true);
    try {
      const res = await sendEmailAction({
        recipient: testRecipient,
        subject: 'ToolifyAI Mail Server Test',
        body: 'Hello! This is a test email sent from your ToolifyAI Admin Panel. Your mail server setup is working properly!',
      });

      toast({
        title: 'Test Email Dispatched!',
        description: res.message,
      });
    } catch (err: any) {
      toast({
        title: 'Test Failed',
        description: err.message || 'Failed to send test email.',
        variant: 'destructive',
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mail Settings</h1>
        <p className="text-muted-foreground">
          Configure your SMTP mail server, API providers (Resend, Mailgun), and sender credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Mail Server Configuration</CardTitle>
              <CardDescription>
                Set up your SMTP email server or API keys for sending emails.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mail-driver">Mail Driver</Label>
                <Select value={mailSettings.driver} onValueChange={(val) => handleChange('driver', val)}>
                  <SelectTrigger id="mail-driver">
                    <SelectValue placeholder="Select mail driver" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="smtp">SMTP</SelectItem>
                    <SelectItem value="resend">Resend API</SelectItem>
                    <SelectItem value="mailgun">Mailgun API</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {mailSettings.driver === 'resend' ? (
                <div className="space-y-2">
                  <Label htmlFor="resendApiKey">Resend API Key</Label>
                  <Input 
                    id="resendApiKey" 
                    type="password"
                    value={mailSettings.resendApiKey || ''} 
                    onChange={(e) => handleChange('resendApiKey', e.target.value)}
                    placeholder="re_123456789..." 
                  />
                </div>
              ) : mailSettings.driver === 'mailgun' ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="mailgunApiKey">Mailgun API Key</Label>
                    <Input 
                      id="mailgunApiKey" 
                      type="password"
                      value={mailSettings.mailgunApiKey || ''} 
                      onChange={(e) => handleChange('mailgunApiKey', e.target.value)}
                      placeholder="key-123456789..." 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mailgunDomain">Mailgun Domain</Label>
                    <Input 
                      id="mailgunDomain" 
                      value={mailSettings.mailgunDomain || ''} 
                      onChange={(e) => handleChange('mailgunDomain', e.target.value)}
                      placeholder="mg.yourdomain.com" 
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="host">SMTP Host</Label>
                      <Input 
                        id="host" 
                        value={mailSettings.host} 
                        onChange={(e) => handleChange('host', e.target.value)}
                        placeholder="smtp.gmail.com / smtp.hostinger.com" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="port">Port</Label>
                      <Input 
                        id="port" 
                        value={mailSettings.port} 
                        onChange={(e) => handleChange('port', e.target.value)}
                        placeholder="587 / 465" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username / Email</Label>
                      <Input 
                        id="username" 
                        value={mailSettings.username} 
                        onChange={(e) => handleChange('username', e.target.value)}
                        placeholder="your-email@domain.com" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password / App Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={mailSettings.password}
                          onChange={(e) => handleChange('password', e.target.value)}
                          placeholder="your-password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute inset-y-0 right-0 h-full px-3"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="encryption">Encryption</Label>
                    <Select value={mailSettings.encryption} onValueChange={(val) => handleChange('encryption', val)}>
                      <SelectTrigger id="encryption">
                        <SelectValue placeholder="Select encryption" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ssl">SSL (Port 465)</SelectItem>
                        <SelectItem value="tls">TLS (Port 587)</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sender Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="from-name">From Name</Label>
                  <Input 
                    id="from-name" 
                    value={mailSettings.fromName} 
                    onChange={(e) => handleChange('fromName', e.target.value)}
                    placeholder="ToolifyAI" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="from-email">From Email Address</Label>
                  <Input
                    id="from-email"
                    type="email"
                    value={mailSettings.fromEmail}
                    onChange={(e) => handleChange('fromEmail', e.target.value)}
                    placeholder="no-reply@toolifyai.com"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Test Email Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="test-email">Recipient Email</Label>
                <Input 
                  id="test-email" 
                  type="email" 
                  value={testRecipient}
                  onChange={(e) => setTestRecipient(e.target.value)}
                  placeholder="admin@example.com"
                />
              </div>
              <Button onClick={handleSendTestMail} disabled={isSendingTest} className="w-full">
                {isSendingTest ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4" />}
                Send Test Mail
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving} className="min-w-[140px]">
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4"/>}
          Save Changes
        </Button>
      </div>
    </div>
  );
}
