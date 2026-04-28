import { Router, Request, Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { getAllPlans, getPlanById, createPlan, updatePlan } from '../services/plans.service';

const router = Router();

// GET /api/v1/plans  – public
router.get(
  '/',
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const plans = await getAllPlans();
      res.json({ data: plans });
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/v1/plans/:id  – public
router.get(
  '/:id',
  [param('id').isUUID(), validate],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const plan = await getPlanById(req.params['id']);
      if (!plan) { res.status(404).json({ message: 'Plan not found' }); return; }
      res.json({ data: plan });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/plans  – admin only
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  [
    body('name').trim().notEmpty().isLength({ max: 80 }).escape(),
    body('description').trim().notEmpty().isLength({ max: 500 }).escape(),
    body('priceMonthly').isInt({ min: 0 }),
    body('priceYearly').isInt({ min: 0 }),
    body('features').isArray({ min: 1 }),
    body('features.*').trim().notEmpty().escape(),
    body('maxSeats').isInt({ min: 1 }),
    body('isActive').isBoolean(),
    validate,
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const plan = await createPlan(req.body);
      res.status(201).json({ data: plan, message: 'Plan created' });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/v1/plans/:id  – admin only
router.patch(
  '/:id',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID(),
    body('name').optional().trim().isLength({ max: 80 }).escape(),
    body('priceMonthly').optional().isInt({ min: 0 }),
    body('priceYearly').optional().isInt({ min: 0 }),
    body('isActive').optional().isBoolean(),
    validate,
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updated = await updatePlan(req.params['id'], req.body);
      if (!updated) { res.status(404).json({ message: 'Plan not found' }); return; }
      res.json({ data: updated, message: 'Plan updated' });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
