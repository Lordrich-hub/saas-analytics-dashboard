import { Router, Request, Response, NextFunction } from 'express';
import { query } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { getDashboardMetrics, getRevenueHistory } from '../services/metrics.service';

const router = Router();

router.use(authenticate);

// GET /api/v1/metrics/dashboard
router.get(
  '/dashboard',
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const metrics = await getDashboardMetrics();
      res.json({ data: metrics });
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/v1/metrics/revenue?months=6
router.get(
  '/revenue',
  [query('months').optional().isInt({ min: 1, max: 24 }).toInt(), validate],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const months = Number(req.query['months'] ?? 6);
      const history = await getRevenueHistory(months);
      res.json({ data: history });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
