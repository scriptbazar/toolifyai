export interface Affiliate {
  id: string;
  userId?: string;
  code?: string;
  name?: string;
  email?: string;
  avatar?: string;
  referrals?: number;
  earnings?: number;
  commissionRate?: number;
  totalEarnings?: number;
  unpaidEarnings?: number;
  status?: 'active' | 'pending' | 'suspended' | string;
  createdAt?: string;
}

export interface ReferralRequest {
  id: string;
  affiliateId?: string;
  referredUserId?: string;
  name?: string;
  email?: string;
  avatar?: string;
  requestDate?: string;
  status?: 'pending' | 'approved' | 'rejected' | string;
  commissionAmount?: number;
  createdAt?: string;
}
