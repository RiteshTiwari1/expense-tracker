import { z } from 'zod';

export const CATEGORIES = [
  'food',
  'transport',
  'utilities',
  'entertainment',
  'shopping',
  'health',
  'other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const createExpenseSchema = z.object({
  amount: z
    .number()
    .int('Amount must be an integer (in paisa)')
    .positive('Amount must be positive'),
  category: z.enum(CATEGORIES, {
    errorMap: () => ({ message: `Category must be one of: ${CATEGORIES.join(', ')}` }),
  }),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(500, 'Description must be 500 characters or less'),
  date: z.string().refine(
    (val) => {
      const date = new Date(val);
      return !isNaN(date.getTime());
    },
    { message: 'Invalid date format' }
  ),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export const getExpensesQuerySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  sort: z.enum(['date_desc', 'date_asc']).optional(),
});

export type GetExpensesQuery = z.infer<typeof getExpensesQuerySchema>;
