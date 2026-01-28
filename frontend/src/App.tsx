import { useState } from 'react';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseFilters } from './components/ExpenseFilters';
import { CategorySummary } from './components/CategorySummary';
import { useExpenses } from './hooks/useExpenses';
import './App.css';

function App() {
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');

  const { data, isLoading, error } = useExpenses(
    category || undefined,
    sort || undefined
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Expense Tracker</h1>
      </header>

      <main className="app-main">
        <aside className="app-sidebar">
          <ExpenseForm />
          <CategorySummary expenses={data?.expenses || []} />
        </aside>

        <section className="app-content">
          <ExpenseFilters
            category={category}
            sort={sort}
            onCategoryChange={setCategory}
            onSortChange={setSort}
          />
          <ExpenseList
            expenses={data?.expenses || []}
            total={data?.total || 0}
            isLoading={isLoading}
            error={error}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
