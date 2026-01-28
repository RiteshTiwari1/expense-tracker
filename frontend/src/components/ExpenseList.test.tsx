import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ExpenseList } from './ExpenseList';
import { Expense } from '../types/expense';

const mockExpenses: Expense[] = [
  {
    id: '1',
    amount: 10050,
    category: 'food',
    description: 'Lunch at office',
    date: '2024-01-15T00:00:00.000Z',
    createdAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: '2',
    amount: 5000,
    category: 'transport',
    description: 'Uber ride',
    date: '2024-01-14T00:00:00.000Z',
    createdAt: '2024-01-14T18:00:00.000Z',
  },
];

describe('ExpenseList', () => {
  it('should display loading state', () => {
    render(
      <ExpenseList
        expenses={[]}
        total={0}
        isLoading={true}
        error={null}
      />
    );

    expect(screen.getByText('Loading expenses...')).toBeInTheDocument();
  });

  it('should display error state', () => {
    render(
      <ExpenseList
        expenses={[]}
        total={0}
        isLoading={false}
        error={new Error('Failed to fetch')}
      />
    );

    expect(screen.getByText('Error: Failed to fetch')).toBeInTheDocument();
  });

  it('should display empty state when no expenses', () => {
    render(
      <ExpenseList
        expenses={[]}
        total={0}
        isLoading={false}
        error={null}
      />
    );

    expect(screen.getByText('No expenses found. Add your first expense!')).toBeInTheDocument();
  });

  it('should display expenses in a table', () => {
    render(
      <ExpenseList
        expenses={mockExpenses}
        total={15050}
        isLoading={false}
        error={null}
      />
    );

    expect(screen.getByText('Lunch at office')).toBeInTheDocument();
    expect(screen.getByText('Uber ride')).toBeInTheDocument();
  });

  it('should format amounts correctly', () => {
    render(
      <ExpenseList
        expenses={mockExpenses}
        total={15050}
        isLoading={false}
        error={null}
      />
    );

    // 10050 paisa = ₹100.50
    expect(screen.getByText('₹100.50')).toBeInTheDocument();
    // 5000 paisa = ₹50.00
    expect(screen.getByText('₹50.00')).toBeInTheDocument();
  });

  it('should display total amount', () => {
    render(
      <ExpenseList
        expenses={mockExpenses}
        total={15050}
        isLoading={false}
        error={null}
      />
    );

    // Total: 15050 paisa = ₹150.50
    expect(screen.getByText('Total: ₹150.50')).toBeInTheDocument();
  });

  it('should display category badges', () => {
    render(
      <ExpenseList
        expenses={mockExpenses}
        total={15050}
        isLoading={false}
        error={null}
      />
    );

    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
  });
});
