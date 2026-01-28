import { prisma } from '../lib/prisma.js';
import { CreateExpenseInput, GetExpensesQuery } from '../validators/expense.validator.js';

export async function createExpense(input: CreateExpenseInput) {
  const expense = await prisma.expense.create({
    data: {
      amount: input.amount,
      category: input.category,
      description: input.description,
      date: new Date(input.date),
    },
  });

  return expense;
}

export async function getExpenses(query: GetExpensesQuery) {
  const where = query.category ? { category: query.category } : {};

  const orderBy =
    query.sort === 'date_desc'
      ? { date: 'desc' as const }
      : query.sort === 'date_asc'
        ? { date: 'asc' as const }
        : { createdAt: 'desc' as const };

  const expenses = await prisma.expense.findMany({
    where,
    orderBy,
  });

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return { expenses, total };
}
