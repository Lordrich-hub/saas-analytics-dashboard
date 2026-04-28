import { getDb } from '../config/firebase';
import { Subscription, SubscriptionStatus, BillingInterval } from '../models';
import { v4 as uuidv4 } from 'uuid';

const COLLECTION = 'subscriptions';

export async function getAllSubscriptions(
  page = 1,
  pageSize = 20,
): Promise<{ items: Subscription[]; total: number }> {
  const db = getDb();
  const snapshot = await db.ref(COLLECTION).once('value');
  const raw = snapshot.val() as Record<string, Subscription> | null;
  const items = raw ? Object.values(raw) : [];
  const total = items.length;
  const paginated = items
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice((page - 1) * pageSize, page * pageSize);
  return { items: paginated, total };
}

export async function getSubscriptionById(id: string): Promise<Subscription | null> {
  const db = getDb();
  const snapshot = await db.ref(`${COLLECTION}/${id}`).once('value');
  return snapshot.val() as Subscription | null;
}

export async function createSubscription(data: {
  userId: string;
  planId: string;
  billingInterval: BillingInterval;
  trialEnd?: string;
}): Promise<Subscription> {
  const db = getDb();
  const now = new Date().toISOString();
  const periodEnd = data.billingInterval === 'yearly'
    ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const subscription: Subscription = {
    id: uuidv4(),
    userId: data.userId,
    planId: data.planId,
    status: data.trialEnd ? 'trialing' : 'active',
    billingInterval: data.billingInterval,
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: false,
    trialEnd: data.trialEnd,
    createdAt: now,
    updatedAt: now,
  };

  await db.ref(`${COLLECTION}/${subscription.id}`).set(subscription);
  return subscription;
}

export async function updateSubscriptionStatus(
  id: string,
  status: SubscriptionStatus,
  cancelAtPeriodEnd = false,
): Promise<Subscription | null> {
  const db = getDb();
  const existing = await getSubscriptionById(id);
  if (!existing) return null;

  const updated: Subscription = {
    ...existing,
    status,
    cancelAtPeriodEnd,
    updatedAt: new Date().toISOString(),
  };
  await db.ref(`${COLLECTION}/${id}`).set(updated);
  return updated;
}

export async function deleteSubscription(id: string): Promise<boolean> {
  const db = getDb();
  const existing = await getSubscriptionById(id);
  if (!existing) return false;
  await db.ref(`${COLLECTION}/${id}`).remove();
  return true;
}
