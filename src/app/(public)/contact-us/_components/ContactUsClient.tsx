'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Mail, ArrowRight, HelpCircle, MessageSquare, Ticket, Send, Check, Clock, Sparkles, MapPin, Phone, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { FaqItem } from '@/ai/flows/settings-management.types';
import * as Icons from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ContactUsClientProps {
    faqs: FaqItem[];
}

export function ContactUsClient({ faqs }: ContactUsClientProps) {
    const { toast } = useToast();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSent, setIsSent] = useState(false);

    const getIconComponent = (iconName?: string): React.ElementType => {
        if (!iconName) return HelpCircle;
        const IconComponent = (Icons as any)[iconName as keyof typeof Icons];
        return IconComponent || HelpCircle;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !message) {
            toast({
                title: "Missing Fields",
                description: "Please fill in all required fields.",
                variant: "destructive",
            });
            return;
        }

        setIsSubmitting(true);
        // Simulate message dispatch
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSent(true);
            toast({
                title: "Message Sent!",
                description: "Thank you for reaching out. Our team will get back to you shortly.",
            });
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
            setTimeout(() => setIsSent(false), 5000);
        }, 800);
    };

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 space-y-16 max-w-6xl">
      {/* Hero Header Section */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5" />
          We're Here To Help
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
          Get in Touch With Us
        </h1>
        <p className="text-muted-foreground text-base md:text-lg">
          Have a question, feedback, or need technical support? Choose your preferred method below to connect with our support team.
        </p>
      </div>

      {/* Support Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Support Ticket Card */}
        <Card className="relative overflow-hidden border-2 border-primary/20 hover:border-primary/40 transition-all duration-300 shadow-md hover:shadow-xl bg-gradient-to-b from-card to-primary/5">
          <CardHeader>
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-2">
              <Ticket className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-bold">Support Tickets</CardTitle>
            <CardDescription>
              For registered users seeking technical help or account support.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-500" />
              Average response time: &lt; 2 hours
            </p>
            <Button asChild className="w-full shadow-md">
              <Link href="/my-tickets">
                <ArrowRight className="mr-2 h-4 w-4" />
                Open Support Ticket
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Direct Email Card */}
        <Card className="relative overflow-hidden border-2 border-muted hover:border-primary/30 transition-all duration-300 shadow-md hover:shadow-xl">
          <CardHeader>
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 mb-2">
              <Mail className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-bold">Direct Email</CardTitle>
            <CardDescription>
              For business partnerships, press, or general inquiries.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground flex items-center gap-2 truncate">
              <Mail className="h-4 w-4 text-purple-500 shrink-0" />
              support@toolifyai.com
            </p>
            <Button asChild variant="secondary" className="w-full">
              <a href="mailto:support@toolifyai.com">
                <Mail className="mr-2 h-4 w-4" />
                Send Email
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Main Contact Form & Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Form */}
        <Card className="lg:col-span-7 shadow-lg border-2 border-muted">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Send Us a Message</CardTitle>
            <CardDescription>
              Fill out the form below and we will get back to you as soon as possible.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Your Name *</Label>
                  <Input 
                    id="contact-name" 
                    placeholder="John Doe" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email Address *</Label>
                  <Input 
                    id="contact-email" 
                    type="email" 
                    placeholder="john@example.com" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-subject">Subject</Label>
                <Input 
                  id="contact-subject" 
                  placeholder="How can we help you?" 
                  value={subject} 
                  onChange={(e) => setSubject(e.target.value)} 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-message">Message *</Label>
                <Textarea 
                  id="contact-message" 
                  placeholder="Write your message here..." 
                  rows={5} 
                  value={message} 
                  onChange={(e) => setMessage(e.target.value)} 
                  required 
                />
              </div>

              <Button type="submit" className="w-full shadow-md" size="lg" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span className="flex items-center gap-2">Sending...</span>
                ) : isSent ? (
                  <span className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-400" />
                    Sent Successfully
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Send Message
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Sidebar Info Card */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-muted/40 border-2 border-muted shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Quick Assistance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-lg text-primary shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Support Hours</h4>
                  <p className="text-muted-foreground mt-1">Monday – Friday: 9:00 AM – 6:00 PM (EST)</p>
                  <p className="text-muted-foreground">Weekend: Emergency Tickets Only</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500 shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Global Office</h4>
                  <p className="text-muted-foreground mt-1">ToolifyAI Technologies Inc.</p>
                  <p className="text-muted-foreground">Cloud-native global platform</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500 shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Data Privacy &amp; Security</h4>
                  <p className="text-muted-foreground mt-1">All communications are encrypted and private. We never share your details.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* FAQ Section */}
      {faqs.length > 0 && (
        <Card className="border-2 border-muted shadow-lg">
            <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
                    <HelpCircle className="h-7 w-7 text-primary" />
                    Frequently Asked Questions
                </CardTitle>
                <CardDescription>
                  Find instant answers to common questions about our platform and support.
                </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
                <Accordion type="single" collapsible className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {faqs.map((faq) => {
                    const Icon = getIconComponent(faq.icon as string);
                    return (
                        <AccordionItem value={faq.question} key={faq.id} className="border rounded-lg p-2 bg-card">
                            <AccordionTrigger className="faq-accordion-trigger hover:no-underline">
                                <div className="flex items-center gap-3 text-left">
                                  <div className="p-2 bg-primary/10 rounded-full shrink-0">
                                      <Icon className="h-4 w-4 text-primary" />
                                  </div>
                                  <span className="font-semibold text-sm">{faq.question}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pl-12 text-sm leading-relaxed">
                                {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
