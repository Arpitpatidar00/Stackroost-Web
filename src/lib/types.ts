/** Response shapes of the Stackroost API (docs/INTEGRATION.md in stackroost-backend). */
export interface Price {
  priceId: string;
  interval: 'month' | 'year';
  amountMinor: number;
  currency: string;
}

export interface Plan {
  key: string;
  name: string;
  description: string;
  rank: number;
  modules: string[];
  features: string[];
  prices: Price[];
}

export interface Catalogue {
  plans: Plan[];
  /** Paddle.js settings; null while nothing is for sale. */
  checkout: { environment: 'sandbox' | 'production'; clientToken: string } | null;
  /** A free launch: every account has this plan (its key) at no charge. */
  freeAccess?: { plan: string } | null;
  license: { maxDevices: number };
}

export interface Me {
  account: {
    id: string;
    email: string;
    name?: string | null;
    avatarUrl?: string | null;
    role: string;
  };
}

export interface Device {
  id: string;
  name: string;
  appVersion: string;
  lastSeenAt: string;
}

export interface AccountOverview {
  email: string;
  plan: { key: string; name: string; modules: string[]; features: string[] } | null;
  subscription: {
    id: string;
    status: string;
    priceId: string;
    currentPeriodEndsAt: string | null;
    scheduledChange: { action: string; effectiveAt: string | null } | null;
    pendingPlanChange: { plan: string; priceId: string; effectiveAt?: string | null } | null;
    paymentFailing: boolean;
  } | null;
  license: { keyPreview: string; status: string; maxDevices: number; devices: Device[] } | null;
}

/** POST /v1/billing/subscription/change/preview. Money amounts are minor units as strings. */
export interface ChangePreview {
  change: 'upgrade' | 'interval_switch' | 'downgrade' | 'no_change';
  /** 'now' for upgrades/interval switches, else the period end (ISO). */
  effectiveAt: string | null;
  dueNow: { amount: string; currency: string; action: 'charge' | 'credit' } | null;
  plan: string;
}

/** GET /v1/billing/invoices: the most recent invoices, live from Paddle. Amounts are minor units as strings. */
export interface Invoice {
  id: string;
  billedAt: string;
  description: string;
  amount: string;
  currency: string;
  status: 'paid' | 'due' | 'past_due';
}

export interface Invoices {
  invoices: Invoice[];
  card: { brand: string; last4: string } | null;
}
