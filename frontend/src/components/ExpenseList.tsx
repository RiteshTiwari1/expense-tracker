import { Expense } from '../types/expense';
import { CATEGORIES } from '../constants/categories';

interface ExpenseListProps {
  expenses: Expense[];
  total: number;
  isLoading: boolean;
  error: Error | null;
}

function formatAmount(amountInPaisa: number): string {
  return `₹${(amountInPaisa / 100).toFixed(2)}`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getCategoryLabel(value: string): string {
  const category = CATEGORIES.find((c) => c.value === value);
  return category?.label || value;
}

export function ExpenseList({
  expenses,
  total,
  isLoading,
  error,
}: ExpenseListProps) {
  if (isLoading) {
    return <div className="loading">Loading expenses...</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error.message}</div>;
  }

  return (
    <div className="expense-list">
      <div className="expense-header">
        <h2>Expenses</h2>
        <div className="expense-total">Total: {formatAmount(total)}</div>
      </div>

      {expenses.length === 0 ? (
        <p className="no-expenses">No expenses found. Add your first expense!</p>
      ) : (
        <table className="expense-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense.id}>
                <td>{formatDate(expense.date)}</td>
                <td>{expense.description}</td>
                <td>
                  <span className={`category-badge category-${expense.category}`}>
                    {getCategoryLabel(expense.category)}
                  </span>
                </td>
                <td className="amount">{formatAmount(expense.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
