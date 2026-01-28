import { CreateExpenseInput, Expense, ExpensesResponse } from '../types/expense';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export async function fetchExpenses(
  category?: string,
  sort?: string
): Promise<ExpensesResponse> {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (sort) params.set('sort', sort);

  const url = `${API_URL}/expenses${params.toString() ? `?${params}` : ''}`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch expenses');
  }

  return response.json();
}

export async function createExpense(
  input: CreateExpenseInput,
  idempotencyKey: string
): Promise<Expense> {
  const response = await fetch(`${API_URL}/expenses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create expense');
  }

  return response.json();
}
