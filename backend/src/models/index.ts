export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'paused';
export type BillingInterval = 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  billingInterval: BillingInterval;
  currentPeriodStart: string; // ISO 8601
  currentPeriodEnd: string;   // ISO 8601
  cancelAtPeriodEnd: boolean;
  trialEnd?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  priceMonthly: number;  // in cents
  priceYearly: number;   // in cents
  features: string[];
  maxSeats: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppUser {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'member' | 'viewer';
  subscriptionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardMetrics {
  mrr: number;
  arr: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  churnRate: number;
  trialConversionRate: number;
  averageRevenuePerUser: number;
  newSubscriptionsThisMonth: number;
  canceledThisMonth: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  subscriptions: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
