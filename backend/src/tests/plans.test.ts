import request from 'supertest';
import app from '../../app';
import * as plansService from '../services/plans.service';

jest.mock('firebase-admin', () => ({
  apps: [],
  initializeApp: jest.fn(),
  credential: { cert: jest.fn() },
  auth: () => ({ verifyIdToken: jest.fn() }),
  database: () => ({}),
}));

jest.mock('../services/plans.service');

const mockPlan = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Starter',
  description: 'Starter plan',
  priceMonthly: 2999,
  priceYearly: 29990,
  features: ['5 users', 'Basic analytics'],
  maxSeats: 5,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('Plans Routes', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /api/v1/plans', () => {
    it('returns list of active plans', async () => {
      (plansService.getAllPlans as jest.Mock).mockResolvedValue([mockPlan]);
      const res = await request(app).get('/api/v1/plans');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Starter');
    });

    it('returns empty array when no plans', async () => {
      (plansService.getAllPlans as jest.Mock).mockResolvedValue([]);
      const res = await request(app).get('/api/v1/plans');
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });
  });

  describe('GET /api/v1/plans/:id', () => {
    it('returns 404 for non-existent plan', async () => {
      (plansService.getPlanById as jest.Mock).mockResolvedValue(null);
      const res = await request(app).get('/api/v1/plans/550e8400-e29b-41d4-a716-446655440001');
      expect(res.status).toBe(404);
    });

    it('returns 422 for invalid UUID', async () => {
      const res = await request(app).get('/api/v1/plans/not-a-uuid');
      expect(res.status).toBe(422);
    });
  });
});
