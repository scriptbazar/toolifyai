'use client';

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signInWithRedirect } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { doc, getDoc, setDoc, addDoc, collection } from "firebase/firestore";
import { logUserLogin } from "@/ai/flows/user-activity";
import ReCAPTCHA from "react-google-recaptcha";
import { getSettings } from "@/ai/flows/settings-management";
import type { SecuritySettings } from '@/ai/flows/settings-management.types';
import { verifyRecaptcha } from '@/ai/flows/verify-recaptcha';
import { useAuth } from "@/context/AuthContext";

import { Suspense } from 'react';

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

function LoginPageContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const { syncSession } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null);
  const [recaptchaValue, setRecaptchaValue] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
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

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        const names = user.displayName?.split(" ") || ["User", ""];
        await setDoc(userDocRef, {
          id: user.uid,
          uid: user.uid,
          firstName: names[0],
          lastName: names.slice(1).join(" "),
          userName: user.email?.split("@")[0] || `user_${user.uid.substring(0, 5)}`,
          email: user.email,
          role: "user",
          createdAt: new Date(),
          planId: "free",
        });
      }

      await syncSession(user);
      try {
        addDoc(collection(db, 'users', user.uid, 'loginHistory'), {
          timestamp: new Date().toISOString(),
          ipAddress: '127.0.0.1 (Localhost)',
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Browser',
          location: 'Localhost / Web',
          status: 'Success'
        }).catch(() => {});
      } catch(e) {}
      logUserLogin(user.uid).catch(() => {});
      
      const role = userDoc.exists() ? userDoc.data()?.role : 'user';
      if (role === 'admin') {
        toast({ title: "Welcome Admin!", description: "Opening Admin Control Panel..." });
        window.location.assign('/admin/dashboard');
        return;
      }
      toast({ title: "Welcome back!" });
      const targetUrl = searchParams.get('redirectUrl') || '/dashboard';
      window.location.assign(targetUrl);

    } catch (error: any) {
      console.error("Google Login Error:", error);
      if (error?.code === 'auth/popup-blocked') {
        toast({
          title: "Browser Popup Blocked",
          description: "Google popup was blocked. Redirecting to Google login page...",
        });
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr) {
          console.error("Redirect fallback error:", redirectErr);
        }
      }
      const msg = error?.code === 'auth/popup-closed-by-user' 
        ? 'Sign-in popup was closed.' 
        : (error?.message?.includes('unexpected response') ? 'Authentication server timeout. Please try again.' : (error?.message || 'Login failed.'));
      toast({ title: "Login Failed", description: msg, variant: "destructive" });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (isSubmitting) return;
    setIsSubmitting(true);

    if (securitySettings?.enableRecaptcha) {
        if (!recaptchaValue) {
            toast({ title: "Verification Required", description: "Please complete the reCAPTCHA.", variant: "destructive" });
            setIsSubmitting(false);
            return;
        }
        try {
            const verification = await verifyRecaptcha(recaptchaValue);
            if (!verification.success) throw new Error(verification.message);
        } catch (error: any) {
             toast({ title: "reCAPTCHA Failed", description: error.message, variant: "destructive" });
             recaptchaRef.current?.reset();
             setIsSubmitting(false);
             return;
        }
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      await syncSession(user);
      try {
        addDoc(collection(db, 'users', user.uid, 'loginHistory'), {
          timestamp: new Date().toISOString(),
          ipAddress: '127.0.0.1 (Localhost)',
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Browser',
          location: 'Localhost / Web',
          status: 'Success'
        }).catch(() => {});
      } catch(e) {}
      logUserLogin(user.uid).catch(() => {});
      
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef).catch(() => null);
      const role = userDocSnap && userDocSnap.exists() ? userDocSnap.data()?.role : 'user';

      if (role === 'admin') {
        toast({ title: "Welcome Admin!", description: "Opening Admin Control Panel..." });
        window.location.assign('/admin/dashboard');
        return;
      }

      toast({ title: "Welcome back!" });
      const targetUrl = searchParams.get('redirectUrl') || '/dashboard';
      window.location.assign(targetUrl);
      
    } catch (error: any) {
      console.error("Login error:", error);
      const msg = error?.code === 'auth/invalid-credential' || error?.code === 'auth/wrong-password' || error?.code === 'auth/user-not-found'
        ? 'Invalid email or password.'
        : (error?.message?.includes('unexpected response') ? 'Server authentication issue. Please try again.' : 'Invalid credentials or network error.');
      toast({ title: "Login Failed", description: msg, variant: "destructive" });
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
          <CardTitle className="text-xl font-bold tracking-tight">Login</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">Enter your credentials to access your account</CardDescription>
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
                        <Input placeholder="name@example.com" className="h-9 text-sm" {...field} disabled={isSubmitting} />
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
                       <div className="flex items-center justify-between">
                         <FormLabel className="text-xs font-semibold">Password</FormLabel>
                         <Link href="/forgot-password">
                            <span className="text-xs text-primary hover:underline font-medium">Forgot Password?</span>
                         </Link>
                       </div>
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
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
              <Button type="submit" className="w-full gap-2 h-9 text-sm font-semibold mt-1" disabled={isSubmitting || isGoogleLoading}>
                {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin"/>Logging in...</> : <><LogIn className="h-4 w-4"/>Log In</>}
              </Button>
            </form>
          </Form>

          <div className="relative my-3">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full h-9 text-sm font-medium relative" 
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isSubmitting}
          >
            {isGoogleLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : (
              <svg className="h-4 w-4 mr-2 shrink-0" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 3.84-.98 5.11-2.67l-3.57-2.77c-.72.48-1.64.76-2.54.76-2.43 0-4.48-1.63-5.22-3.82H2.18v2.88C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M6.78 14.5c-.19-.58-.3-1.19-.3-1.82s.11-1.24.3-1.82V7.98H2.18C1.43 9.49 1 11.2 1 13s.43 3.51 1.18 5.02l4.6-3.52z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 6.98l4.6 3.52c.74-2.19 2.79-3.82 5.22-3.82z"
                  fill="#EA4335"
                />
              </svg>
            )}
            Log in with Google
          </Button>

          <div className="pt-1 text-center text-xs text-muted-foreground">
            New here?{" "}
            <Link href="/signup" className="font-bold text-primary hover:underline">
              Create an account
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <LoginPageContent />
    </Suspense>
  );
}
