export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
}

export interface ExpensesResponse {
  expenses: Expense[];
  total: number;
}

export interface CreateExpenseInput {
  amount: number;
  category: string;
  description: string;
  date: string;
}
