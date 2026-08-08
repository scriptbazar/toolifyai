'use client';

import { useState, useEffect, useRef } from 'react';
import {
  UploadCloud,
  Save,
  Lock,
  Loader2,
  X,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, updatePassword, type User as FirebaseUser } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { countries } from '@/lib/countries';
import { Combobox } from '@/components/ui/combobox';
import { sendPasswordChangeEmail } from '@/ai/flows/send-email';
import { updateUserProfile } from '@/ai/flows/user-management';
import { useRouter } from 'next/navigation';

interface UserProfile {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  photoURL?: string;
  avatarUrl?: string;
  mobileNumber?: string;
  countryCode?: string;
}

export default function ProfileSettingsPage() {
  const { toast } = useToast();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const userDocRef = doc(db, 'users', currentUser.uid);
        try {
          const userDocSnap = await getDoc(userDocRef);
          const names = currentUser.displayName?.split(' ') || ['User', ''];
          const baseProfile: UserProfile = {
            firstName: names[0] || 'User',
            lastName: names.slice(1).join(' ') || '',
            userName: currentUser.email?.split('@')[0] || 'user',
            email: currentUser.email || '',
            photoURL: currentUser.photoURL || '',
            avatarUrl: currentUser.photoURL || '',
          };

          if (userDocSnap.exists()) {
             const data = userDocSnap.data() as UserProfile;
             setProfile({
               ...baseProfile,
               ...data,
               photoURL: data.photoURL || data.avatarUrl || currentUser.photoURL || '',
               avatarUrl: data.avatarUrl || data.photoURL || currentUser.photoURL || '',
             });
          } else {
             setProfile(baseProfile);
          }
        } catch (error) {
          console.error("Error fetching user document:", error);
          toast({
            title: "Error",
            description: "Could not load user profile.",
            variant: "destructive",
          });
        }
      } else {
        router.push('/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [toast, router]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setProfile(prev => prev ? { ...prev, [id]: value } : null);
  };
  
  const handleSelectChange = (id: string, value: string) => {
    setProfile(prev => prev ? { ...prev, [id]: value } : null);
  };

  const handleSaveChanges = async () => {
    if (!user || !profile) return;

    if (newPassword && newPassword !== confirmPassword) {
      toast({ title: 'Error', description: 'New passwords do not match.', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    
    try {
      const plainProfileData = {
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        userName: profile.userName || '',
        photoURL: profile.photoURL || '',
        avatarUrl: profile.avatarUrl || '',
        mobileNumber: profile.mobileNumber || '',
        countryCode: profile.countryCode || '',
      };
      const result = await updateUserProfile(user.uid, plainProfileData);
      if (!result.success) {
        throw new Error(result.message);
      }
      
      if (newPassword && user) {
        await updatePassword(user, newPassword);
        await sendPasswordChangeEmail({
          to: profile.email,
          name: profile.firstName,
        });
        setNewPassword('');
        setConfirmPassword('');
      }

      toast({
        title: 'Profile Updated',
        description: 'Your profile has been saved successfully.',
      });

    } catch (error: any) {
       toast({
        title: "Update Failed",
        description: error.message || "An unknown error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  if (loading || !profile) {
    return (
      <div className="space-y-6 p-4 md:p-8">
        <Skeleton className="h-6 w-48" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1"><Skeleton className="h-64 w-full" /></div>
            <div className="lg:col-span-2"><Skeleton className="h-64 w-full" /></div>
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const avatarSrc = profile.photoURL || profile.avatarUrl || user?.photoURL || '';

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Edit Profile</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.back()}>
                <X className="mr-2 h-4 w-4"/>
                Cancel
            </Button>
            <Button onClick={handleSaveChanges} disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save Changes
            </Button>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
             <Card className="h-full">
                <CardHeader>
                    <CardTitle>Profile Picture</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                   <Avatar className="h-40 w-40 text-6xl shadow-md border-2 border-primary/20">
                     {avatarSrc ? (
                       <AvatarImage src={avatarSrc} alt={profile.firstName} className="object-cover" />
                     ) : null}
                     <AvatarFallback className="bg-primary/10 text-primary font-extrabold">
                       {profile.firstName?.[0]?.toUpperCase() || 'U'}
                     </AvatarFallback>
                   </Avatar>
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />
                   <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
                       <UploadCloud className="mr-2 h-4 w-4" />
                       Upload Profile
                   </Button>
                </CardContent>
             </Card>
        </div>
        <div className="lg:col-span-2">
            <Card className="h-full">
                <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input id="firstName" value={profile.firstName || ''} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input id="lastName" value={profile.lastName || ''} onChange={handleInputChange} />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" value={profile.email || ''} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="userName">Username</Label>
                            <Input id="userName" value={profile.userName || ''} onChange={handleInputChange} />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="countryCode">Country Code</Label>
                           <Combobox
                                items={countries.map(country => ({
                                    value: country.dial_code,
                                    label: `${country.flag} ${country.name} (${country.dial_code})`,
                                }))}
                                value={profile.countryCode || ''}
                                onValueChange={(value) => handleSelectChange('countryCode', value)}
                                placeholder="Select country..."
                                searchPlaceholder="Search country..."
                                notFoundMessage="No country found."
                            />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="mobileNumber">Mobile Number</Label>
                          <Input id="mobileNumber" value={profile.mobileNumber || ''} onChange={handleInputChange} placeholder="Enter mobile number" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>

       <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Security Settings
            </CardTitle>
            <CardDescription>Manage your password.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
             <div>
                <h3 className="text-lg font-medium mb-4">Change Password</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <div className="relative">
                        <Input id="new-password" type={showPassword ? 'text' : 'password'} placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                        <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                    </div>
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                    <div className="relative">
                        <Input id="confirm-password" type={showConfirmPassword ? 'text' : 'password'} placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                         <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                    </div>
                  </div>
                </div>
             </div>
          </CardContent>
       </Card>
    </div>
  );
}
