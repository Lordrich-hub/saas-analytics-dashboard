import { getDb } from '../config/firebase';
import { Plan } from '../models';
import { v4 as uuidv4 } from 'uuid';

const COLLECTION = 'plans';

export async function getAllPlans(): Promise<Plan[]> {
  const db = getDb();
  const snapshot = await db.ref(COLLECTION).once('value');
  const raw = snapshot.val() as Record<string, Plan> | null;
  return raw ? Object.values(raw).filter((p) => p.isActive) : [];
}

export async function getPlanById(id: string): Promise<Plan | null> {
  const db = getDb();
  const snapshot = await db.ref(`${COLLECTION}/${id}`).once('value');
  return snapshot.val() as Plan | null;
}

export async function createPlan(data: Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>): Promise<Plan> {
  const db = getDb();
  const now = new Date().toISOString();
  const plan: Plan = { ...data, id: uuidv4(), createdAt: now, updatedAt: now };
  await db.ref(`${COLLECTION}/${plan.id}`).set(plan);
  return plan;
}

export async function updatePlan(id: string, data: Partial<Plan>): Promise<Plan | null> {
  const db = getDb();
  const existing = await getPlanById(id);
  if (!existing) return null;
  const updated: Plan = { ...existing, ...data, id, updatedAt: new Date().toISOString() };
  await db.ref(`${COLLECTION}/${id}`).set(updated);
  return updated;
}
