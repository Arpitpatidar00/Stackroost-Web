/** Response shapes of the admin API (`/v1/admin`, stackroost-backend admin.controller.ts). */
import type { AccountOverview } from './types';

export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'paused' | 'canceled';
export type EffectiveFrom = 'immediately' | 'next_billing_period';

/** GET /v1/admin/stats */
export interface AdminStats {
  accounts: number;
  /** plan key → status → count */
  subscriptionsByPlan: Record<string, Partial<Record<SubscriptionStatus, number>>>;
  /** currency → monthly recurring revenue in minor units (list price). */
  mrrMinor: Record<string, number>;
}

/** GET /v1/admin/catalogue: the ids plans are composed from (the desktop app's contract). */
export interface AppContract {
  modules: string[];
  features: string[];
}

export interface AdminPrice {
  id: string;
  planId: string;
  paddlePriceId: string;
  interval: 'month' | 'year';
  amountMinor: number;
  currency: string;
  isActive: boolean;
}

/** GET /v1/admin/plans (every plan and price, active or not). */
export interface AdminPlan {
  id: string;
  key: string;
  name: string;
  description: string;
  rank: number;
  modules: string[];
  features: string[];
  isActive: boolean;
  paddleProductId: string | null;
  prices: AdminPrice[];
}

export interface AdminCoupon {
  id: string;
  code: string;
  paddleDiscountId: string;
  type: 'percentage' | 'flat';
  /** percentage: "10" = 10 %; flat: minor units ("500" = 5.00). */
  amount: string;
  currency: string | null;
  recurring: boolean;
  maxRecurringIntervals: number | null;
  usageLimit: number | null;
  expiresAt: string | null;
  planIds: string[];
  isActive: boolean;
  createdAt: string;
}

export interface AdminSubscription {
  id: string;
  status: SubscriptionStatus;
  priceId: string;
  currentPeriodEndsAt: string | null;
  scheduledChange: { action: string; effectiveAt: string | null } | null;
  pendingPriceId: string | null;
  customerId: string;
  account: { id: string; email: string } | null;
  updatedAt: string;
}

export interface AdminAccount {
  id: string;
  email: string;
  name: string | null;
  role: 'user' | 'admin';
  lastLoginAt: string | null;
  createdAt: string;
}

/** GET /v1/admin/accounts/:id */
export type AdminAccountDetail = Omit<AccountOverview, 'email'> & { account: AdminAccount };

export interface AuditEntry {
  id: string;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata: Record<string, unknown>;
  ip: string | null;
  createdAt: string;
}

/** GET/PUT /v1/admin/app-versions/:platform (null until an admin sets one). */
export interface VersionPolicy {
  platform: string;
  minimumVersion: string;
  latestVersion: string | null;
  message: string | null;
  updatedById: string;
  updatedAt: string;
}
