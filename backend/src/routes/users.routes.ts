import { Router, Request, Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { getAllUsers, getUserById, createUser, updateUser } from '../services/users.service';

const router = Router();

router.use(authenticate);

// GET /api/v1/users
router.get(
  '/',
  requireRole('admin'),
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await getAllUsers();
      res.json({ data: users });
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/v1/users/:id
router.get(
  '/:id',
  [param('id').isUUID(), validate],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await getUserById(req.params['id']);
      if (!user) { res.status(404).json({ message: 'User not found' }); return; }
      res.json({ data: user });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/users
router.post(
  '/',
  requireRole('admin'),
  [
    body('email').isEmail().normalizeEmail(),
    body('displayName').trim().notEmpty().isLength({ max: 100 }).escape(),
    body('role').isIn(['admin', 'member', 'viewer']),
    validate,
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await createUser(req.body);
      res.status(201).json({ data: user, message: 'User created' });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/v1/users/:id
router.patch(
  '/:id',
  [
    param('id').isUUID(),
    body('displayName').optional().trim().isLength({ max: 100 }).escape(),
    body('role').optional().isIn(['admin', 'member', 'viewer']),
    validate,
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await updateUser(req.params['id'], req.body);
      if (!updated) { res.status(404).json({ message: 'User not found' }); return; }
      res.json({ data: updated, message: 'User updated' });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
