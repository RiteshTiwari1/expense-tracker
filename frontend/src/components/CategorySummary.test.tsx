import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CategorySummary } from './CategorySummary';
import { Expense } from '../types/expense';

const mockExpenses: Expense[] = [
  {
    id: '1',
    amount: 10000,
    category: 'food',
    description: 'Lunch',
    date: '2024-01-15T00:00:00.000Z',
    createdAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: '2',
    amount: 5000,
    category: 'food',
    description: 'Dinner',
    date: '2024-01-15T00:00:00.000Z',
    createdAt: '2024-01-15T18:00:00.000Z',
  },
  {
    id: '3',
    amount: 8000,
    category: 'transport',
    description: 'Uber',
    date: '2024-01-15T00:00:00.000Z',
    createdAt: '2024-01-15T12:00:00.000Z',
  },
];

describe('CategorySummary', () => {
  it('should render nothing when there are no expenses', () => {
    const { container } = render(<CategorySummary expenses={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('should display category labels for expenses', () => {
    render(<CategorySummary expenses={mockExpenses} />);

    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
  });

  it('should display correct totals for each category', () => {
    render(<CategorySummary expenses={mockExpenses} />);

    // Food total: 10000 + 5000 = 15000 paisa = ₹150.00
    expect(screen.getByText('₹150.00')).toBeInTheDocument();
    // Transport total: 8000 paisa = ₹80.00
    expect(screen.getByText('₹80.00')).toBeInTheDocument();
  });

  it('should display the heading', () => {
    render(<CategorySummary expenses={mockExpenses} />);
    expect(screen.getByText('Spending by Category')).toBeInTheDocument();
  });

  it('should not display categories with zero expenses', () => {
    render(<CategorySummary expenses={mockExpenses} />);

    // These categories have no expenses
    expect(screen.queryByText('Shopping')).not.toBeInTheDocument();
    expect(screen.queryByText('Health')).not.toBeInTheDocument();
    expect(screen.queryByText('Entertainment')).not.toBeInTheDocument();
  });
});
