import { Expense } from '../types/expense';
import { CATEGORIES } from '../constants/categories';

interface CategorySummaryProps {
  expenses: Expense[];
}

function formatAmount(amountInPaisa: number): string {
  return `₹${(amountInPaisa / 100).toFixed(2)}`;
}

export function CategorySummary({ expenses }: CategorySummaryProps) {
  const categoryTotals = CATEGORIES.map((category) => {
    const total = expenses
      .filter((expense) => expense.category === category.value)
      .reduce((sum, expense) => sum + expense.amount, 0);
    return {
      ...category,
      total,
    };
  }).filter((category) => category.total > 0);

  if (categoryTotals.length === 0) {
    return null;
  }

  return (
    <div className="category-summary">
      <h3>Spending by Category</h3>
      <div className="category-bars">
        {categoryTotals.map((category) => (
          <div key={category.value} className="category-bar-item">
            <div className="category-bar-header">
              <span className={`category-badge category-${category.value}`}>
                {category.label}
              </span>
              <span className="category-amount">{formatAmount(category.total)}</span>
            </div>
            <div className="category-bar-track">
              <div
                className={`category-bar-fill category-bar-${category.value}`}
                style={{
                  width: `${(category.total / Math.max(...categoryTotals.map((c) => c.total))) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
