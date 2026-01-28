import { Router, Request, Response, NextFunction } from 'express';
import { createExpense, getExpenses } from '../services/expense.service.js';
import {
  createExpenseSchema,
  getExpensesQuerySchema,
} from '../validators/expense.validator.js';
import { idempotencyMiddleware, storeIdempotencyResponse } from '../middleware/idempotency.js';

const router = Router();

// Wrapper to handle async errors
const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// POST /api/expenses
router.post(
  '/',
  asyncHandler(idempotencyMiddleware),
  asyncHandler(async (req: Request, res: Response) => {
    const input = createExpenseSchema.parse(req.body);
    const expense = await createExpense(input);

    // Store idempotency response
    await storeIdempotencyResponse(
      res.locals.idempotencyKey,
      res.locals.bodyHash,
      201,
      expense
    );

    res.status(201).json(expense);
  })
);

// GET /api/expenses
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const query = getExpensesQuerySchema.parse(req.query);
    const result = await getExpenses(query);
    res.json(result);
  })
);

export default router;
