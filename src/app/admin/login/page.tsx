'use client';

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Eye, EyeOff, ShieldCheck, Loader2 } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import Link from "next/link";
import { getSettings } from "@/ai/flows/settings-management";
import type { SecuritySettings } from '@/ai/flows/settings-management.types';
import ReCAPTCHA from "react-google-recaptcha";
import { verifyRecaptcha } from "@/ai/flows/verify-recaptcha";
import { useAuth } from "@/context/AuthContext";

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export default function AdminLoginPage() {
  const { toast } = useToast();
  const { syncSession } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null);
  const [recaptchaValue, setRecaptchaValue] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const appSettings = await getSettings();
        setSecuritySettings(appSettings.general?.security ?? null);
      } catch (error) {
        console.error("Failed to load security settings", error);
      }
    }
    fetchSettings();
  }, []);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (isSubmitting) return;
    setIsSubmitting(true);

    if (securitySettings?.enableRecaptcha && securitySettings.recaptchaSiteKey) {
        if (!recaptchaValue) {
            toast({
                title: "Verification Failed",
                description: "Please complete the reCAPTCHA verification.",
                variant: "destructive",
            });
            setIsSubmitting(false);
            return;
        }
        try {
            const verification = await verifyRecaptcha(recaptchaValue);
            if (!verification.success) throw new Error(verification.message);
        } catch (error: any) {
             toast({
                title: "reCAPTCHA Verification Failed",
                description: error.message || 'Could not verify reCAPTCHA.',
                variant: "destructive",
            });
            recaptchaRef.current?.reset();
            setIsSubmitting(false);
            return;
        }
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists() && userDocSnap.data().role === 'admin') {
        const synced = await syncSession(user);
        if (!synced) throw new Error('Failed to create secure session.');

        toast({
          title: "Admin Authenticated",
          description: "Welcome to the control panel. Redirecting...",
        });
        
        window.location.assign('/admin/dashboard');
      } else {
        await auth.signOut();
        toast({
          title: "Access Denied",
          description: "You do not have administrative privileges.",
          variant: "destructive",
        });
        setIsSubmitting(false);
      }
    } catch (error: any) {
      console.error("Admin login error:", error);
      toast({
        title: "Login Failed",
        description: "Incorrect email or password, or insufficient permissions.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    } finally {
        recaptchaRef.current?.reset();
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-[390px] shadow-2xl border border-border/80">
        <CardHeader className="text-center px-6 pt-6 pb-2 space-y-1">
           <Link href="/" className="inline-flex justify-center items-center gap-2 mb-2 group">
            <Logo className="h-7 w-7 transition-transform group-hover:scale-110" />
            <span className="text-xl font-black tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              ToolifyAI
            </span>
          </Link>
          <CardTitle className="text-xl font-bold tracking-tight flex items-center justify-center gap-1.5">
            <ShieldCheck className="text-primary h-5 w-5" />
            Admin Access
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">Sign in to administrative control panel</CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-6 pt-3 space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <div className="space-y-3">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-xs font-semibold">Email</FormLabel>
                      <FormControl>
                        <Input placeholder="admin@toolifyai.com" className="h-9 text-sm" {...field} disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-xs font-semibold">Password</FormLabel>
                       <div className="relative">
                        <FormControl>
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="h-9 text-sm pr-9"
                            {...field}
                            disabled={isSubmitting}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-9 w-9 px-2 text-muted-foreground hover:text-foreground"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={isSubmitting}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              </div>
              {securitySettings?.enableRecaptcha && securitySettings.recaptchaSiteKey && (
                <div className="flex justify-center py-1 scale-90 origin-center">
                    <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey={securitySettings.recaptchaSiteKey}
                        onChange={(v) => setRecaptchaValue(v)}
                    />
                </div>
               )}
              <Button type="submit" className="w-full font-semibold h-9 text-sm mt-1" disabled={isSubmitting}>
                {isSubmitting ? (
                    <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin"/> Authenticating...
                    </span>
                ) : "Sign In to Control Panel"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
