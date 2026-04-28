import { Router, Request, Response, NextFunction } from 'express';
import { body, param, query } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  getAllSubscriptions,
  getSubscriptionById,
  createSubscription,
  updateSubscriptionStatus,
  deleteSubscription,
} from '../services/subscriptions.service';

const router = Router();

router.use(authenticate);

// GET /api/v1/subscriptions
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
    validate,
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = Number(req.query['page'] ?? 1);
      const pageSize = Number(req.query['pageSize'] ?? 20);
      const { items, total } = await getAllSubscriptions(page, pageSize);
      res.json({
        data: items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      });
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/v1/subscriptions/:id
router.get(
  '/:id',
  [param('id').isUUID(), validate],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const sub = await getSubscriptionById(req.params['id']);
      if (!sub) { res.status(404).json({ message: 'Subscription not found' }); return; }
      res.json({ data: sub });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/subscriptions
router.post(
  '/',
  [
    body('userId').trim().notEmpty().escape(),
    body('planId').trim().notEmpty().escape(),
    body('billingInterval').isIn(['monthly', 'yearly']),
    body('trialEnd').optional().isISO8601(),
    validate,
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const sub = await createSubscription(req.body);
      res.status(201).json({ data: sub, message: 'Subscription created' });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/v1/subscriptions/:id/status
router.patch(
  '/:id/status',
  [
    param('id').isUUID(),
    body('status').isIn(['active', 'trialing', 'past_due', 'canceled', 'paused']),
    body('cancelAtPeriodEnd').optional().isBoolean(),
    validate,
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await updateSubscriptionStatus(
        req.params['id'],
        req.body.status,
        req.body.cancelAtPeriodEnd,
      );
      if (!updated) { res.status(404).json({ message: 'Subscription not found' }); return; }
      res.json({ data: updated, message: 'Status updated' });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/v1/subscriptions/:id
router.delete(
  '/:id',
  [param('id').isUUID(), validate],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const deleted = await deleteSubscription(req.params['id']);
      if (!deleted) { res.status(404).json({ message: 'Subscription not found' }); return; }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

export default router;
