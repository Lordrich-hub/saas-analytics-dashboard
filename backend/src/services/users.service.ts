import { getDb } from '../config/firebase';
import { AppUser } from '../models';
import { v4 as uuidv4 } from 'uuid';

const COLLECTION = 'users';

export async function getUserById(id: string): Promise<AppUser | null> {
  const db = getDb();
  const snapshot = await db.ref(`${COLLECTION}/${id}`).once('value');
  return snapshot.val() as AppUser | null;
}

export async function getAllUsers(): Promise<AppUser[]> {
  const db = getDb();
  const snapshot = await db.ref(COLLECTION).once('value');
  const raw = snapshot.val() as Record<string, AppUser> | null;
  return raw ? Object.values(raw) : [];
}

export async function createUser(data: Omit<AppUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<AppUser> {
  const db = getDb();
  const now = new Date().toISOString();
  const user: AppUser = { ...data, id: uuidv4(), createdAt: now, updatedAt: now };
  await db.ref(`${COLLECTION}/${user.id}`).set(user);
  return user;
}

export async function updateUser(id: string, data: Partial<AppUser>): Promise<AppUser | null> {
  const db = getDb();
  const existing = await getUserById(id);
  if (!existing) return null;
  const updated: AppUser = { ...existing, ...data, id, updatedAt: new Date().toISOString() };
  await db.ref(`${COLLECTION}/${id}`).set(updated);
  return updated;
}
