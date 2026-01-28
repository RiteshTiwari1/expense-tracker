import { CATEGORIES } from '../constants/categories';

interface ExpenseFiltersProps {
  category: string;
  sort: string;
  onCategoryChange: (category: string) => void;
  onSortChange: (sort: string) => void;
}

export function ExpenseFilters({
  category,
  sort,
  onCategoryChange,
  onSortChange,
}: ExpenseFiltersProps) {
  return (
    <div className="expense-filters">
      <div className="filter-group">
        <label htmlFor="filter-category">Filter by Category</label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-sort">Sort by</label>
        <select
          id="filter-sort"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="">Default</option>
          <option value="date_desc">Date (Newest First)</option>
          <option value="date_asc">Date (Oldest First)</option>
        </select>
      </div>
    </div>
  );
}
