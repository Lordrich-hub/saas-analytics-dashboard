import request from 'supertest';
import app from '../../app';

// Mock firebase-admin before anything loads it
jest.mock('firebase-admin', () => {
  const auth = { verifyIdToken: jest.fn() };
  const db = {
    ref: jest.fn().mockReturnThis(),
    once: jest.fn(),
    set: jest.fn(),
    remove: jest.fn(),
  };
  return {
    apps: [],
    initializeApp: jest.fn(),
    credential: { cert: jest.fn() },
    auth: () => auth,
    database: () => db,
  };
});

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('GET /api/v1/unknown', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/unknown');
    expect(res.status).toBe(404);
    expect(res.body.message).toContain('not found');
  });
});
