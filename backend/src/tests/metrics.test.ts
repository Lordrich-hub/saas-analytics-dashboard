import { getDashboardMetrics } from '../services/metrics.service';
import * as firebaseConfig from '../config/firebase';
import { Subscription } from '../models';

jest.mock('../config/firebase');

const mockSubs: Subscription[] = [
  {
    id: 'sub-1',
    userId: 'user-1',
    planId: 'plan-1',
    status: 'active',
    billingInterval: 'monthly',
    currentPeriodStart: '2024-01-01T00:00:00.000Z',
    currentPeriodEnd: '2024-02-01T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sub-2',
    userId: 'user-2',
    planId: 'plan-1',
    status: 'canceled',
    billingInterval: 'yearly',
    currentPeriodStart: '2024-01-01T00:00:00.000Z',
    currentPeriodEnd: '2025-01-01T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const mockPlans = {
  'plan-1': { priceMonthly: 2999, priceYearly: 29990 },
};

describe('MetricsService', () => {
  beforeEach(() => {
    const mockDb = {
      ref: jest.fn().mockReturnThis(),
      once: jest.fn()
        .mockResolvedValueOnce({ val: () => Object.fromEntries(mockSubs.map((s) => [s.id, s])) })
        .mockResolvedValueOnce({ val: () => mockPlans }),
    };
    (firebaseConfig.getDb as jest.Mock).mockReturnValue(mockDb);
  });

  it('calculates MRR correctly for active monthly subscriptions', async () => {
    const metrics = await getDashboardMetrics();
    expect(metrics.mrr).toBe(2999);
    expect(metrics.activeSubscriptions).toBe(1);
    expect(metrics.totalSubscriptions).toBe(2);
  });

  it('calculates ARR as 12x MRR', async () => {
    const metrics = await getDashboardMetrics();
    expect(metrics.arr).toBe(metrics.mrr * 12);
  });
});
