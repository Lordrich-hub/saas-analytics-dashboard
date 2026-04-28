import { getDb } from '../config/firebase';
import { DashboardMetrics, RevenueDataPoint, Subscription } from '../models';

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const db = getDb();
  const [subSnap, planSnap] = await Promise.all([
    db.ref('subscriptions').once('value'),
    db.ref('plans').once('value'),
  ]);

  const subscriptions: Subscription[] = subSnap.val()
    ? Object.values(subSnap.val() as Record<string, Subscription>)
    : [];

  const plans: Record<string, { priceMonthly: number; priceYearly: number }> = planSnap.val() ?? {};

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const active = subscriptions.filter((s) => s.status === 'active' || s.status === 'trialing');
  const canceled = subscriptions.filter((s) => s.status === 'canceled');

  const mrr = active.reduce((sum, s) => {
    const plan = plans[s.planId];
    if (!plan) return sum;
    return sum + (s.billingInterval === 'yearly'
      ? Math.round(plan.priceYearly / 12)
      : plan.priceMonthly);
  }, 0);

  const trialing = subscriptions.filter((s) => s.status === 'trialing');
  const converted = subscriptions.filter(
    (s) => s.status === 'active' && s.trialEnd,
  );
  const trialConversionRate = trialing.length + converted.length > 0
    ? (converted.length / (trialing.length + converted.length)) * 100
    : 0;

  const newThisMonth = subscriptions.filter((s) => s.createdAt >= startOfMonth).length;
  const canceledThisMonth = canceled.filter((s) => s.updatedAt >= startOfMonth).length;
  const churnRate = active.length > 0 ? (canceledThisMonth / active.length) * 100 : 0;

  return {
    mrr,
    arr: mrr * 12,
    totalSubscriptions: subscriptions.length,
    activeSubscriptions: active.length,
    churnRate: Math.round(churnRate * 100) / 100,
    trialConversionRate: Math.round(trialConversionRate * 100) / 100,
    averageRevenuePerUser: active.length > 0 ? Math.round(mrr / active.length) : 0,
    newSubscriptionsThisMonth: newThisMonth,
    canceledThisMonth,
  };
}

export async function getRevenueHistory(months = 6): Promise<RevenueDataPoint[]> {
  const db = getDb();
  const snapshot = await db.ref('subscriptions').once('value');
  const subscriptions: Subscription[] = snapshot.val()
    ? Object.values(snapshot.val() as Record<string, Subscription>)
    : [];

  const result: RevenueDataPoint[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const dateStr = date.toISOString().substring(0, 7);
    const activeThen = subscriptions.filter(
      (s) => s.createdAt.substring(0, 7) <= dateStr && s.status !== 'canceled',
    );
    result.push({
      date: dateStr,
      revenue: activeThen.length * 2999,
      subscriptions: activeThen.length,
    });
  }

  return result;
}
