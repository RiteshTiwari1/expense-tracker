import { describe, it, expect } from 'vitest';
import { createExpenseSchema, CATEGORIES } from './expense.validator.js';

describe('createExpenseSchema', () => {
  it('should validate a valid expense', () => {
    const validExpense = {
      amount: 10050,
      category: 'food',
      description: 'Lunch at office',
      date: '2024-01-15',
    };

    const result = createExpenseSchema.safeParse(validExpense);
    expect(result.success).toBe(true);
  });

  it('should reject negative amounts', () => {
    const invalidExpense = {
      amount: -100,
      category: 'food',
      description: 'Test',
      date: '2024-01-15',
    };

    const result = createExpenseSchema.safeParse(invalidExpense);
    expect(result.success).toBe(false);
  });

  it('should reject zero amounts', () => {
    const invalidExpense = {
      amount: 0,
      category: 'food',
      description: 'Test',
      date: '2024-01-15',
    };

    const result = createExpenseSchema.safeParse(invalidExpense);
    expect(result.success).toBe(false);
  });

  it('should reject non-integer amounts', () => {
    const invalidExpense = {
      amount: 100.5,
      category: 'food',
      description: 'Test',
      date: '2024-01-15',
    };

    const result = createExpenseSchema.safeParse(invalidExpense);
    expect(result.success).toBe(false);
  });

  it('should reject invalid categories', () => {
    const invalidExpense = {
      amount: 1000,
      category: 'invalid_category',
      description: 'Test',
      date: '2024-01-15',
    };

    const result = createExpenseSchema.safeParse(invalidExpense);
    expect(result.success).toBe(false);
  });

  it('should accept all valid categories', () => {
    CATEGORIES.forEach((category) => {
      const expense = {
        amount: 1000,
        category,
        description: 'Test',
        date: '2024-01-15',
      };

      const result = createExpenseSchema.safeParse(expense);
      expect(result.success).toBe(true);
    });
  });

  it('should reject empty description', () => {
    const invalidExpense = {
      amount: 1000,
      category: 'food',
      description: '',
      date: '2024-01-15',
    };

    const result = createExpenseSchema.safeParse(invalidExpense);
    expect(result.success).toBe(false);
  });

  it('should reject invalid date format', () => {
    const invalidExpense = {
      amount: 1000,
      category: 'food',
      description: 'Test',
      date: 'not-a-date',
    };

    const result = createExpenseSchema.safeParse(invalidExpense);
    expect(result.success).toBe(false);
  });

  it('should reject description over 500 characters', () => {
    const invalidExpense = {
      amount: 1000,
      category: 'food',
      description: 'a'.repeat(501),
      date: '2024-01-15',
    };

    const result = createExpenseSchema.safeParse(invalidExpense);
    expect(result.success).toBe(false);
  });
});
