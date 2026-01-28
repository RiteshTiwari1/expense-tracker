import { useState, useCallback } from 'react';
import { useCreateExpense } from '../hooks/useExpenses';
import { CATEGORIES } from '../constants/categories';

function generateUUID(): string {
  return crypto.randomUUID();
}

export function ExpenseForm() {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [idempotencyKey, setIdempotencyKey] = useState(generateUUID);
  const [error, setError] = useState<string | null>(null);

  const createExpense = useCreateExpense();

  const resetForm = useCallback(() => {
    setAmount('');
    setCategory('food');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setIdempotencyKey(generateUUID());
    setError(null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amountInPaisa = Math.round(parseFloat(amount) * 100);

    if (isNaN(amountInPaisa) || amountInPaisa <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    try {
      await createExpense.mutateAsync({
        input: {
          amount: amountInPaisa,
          category,
          description: description.trim(),
          date,
        },
        idempotencyKey,
      });
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create expense');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      <h2>Add Expense</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="form-group">
        <label htmlFor="amount">Amount (₹)</label>
        <input
          type="number"
          id="amount"
          step="0.01"
          min="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <input
          type="text"
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What was this expense for?"
          maxLength={500}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="date">Date</label>
        <input
          type="date"
          id="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <button
        type="submit"
        disabled={createExpense.isPending}
        className="submit-button"
      >
        {createExpense.isPending ? 'Adding...' : 'Add Expense'}
      </button>
    </form>
  );
}
