import { Search, X } from 'lucide-react';
import { EVENT_CATEGORIES } from '../../utils/formatters.js';
import { Button } from '../common/Button.jsx';

export function FilterPanel({ filters, onChange, onApply, onClear, hasActiveFilters }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onApply();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <label htmlFor="filter-name" className="sr-only">
            Event name
          </label>
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#94A3B8]" />
          <input
            id="filter-name"
            type="text"
            placeholder="Search by event name..."
            value={filters.name}
            onChange={(e) => onChange('name', e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className="sr-only">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            placeholder="Venue..."
            value={filters.venue}
            onChange={(e) => onChange('venue', e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="sr-only">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="capitalize">
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="sr-only">
              Min price
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              placeholder="Min ₹"
              value={filters.minPrice}
              onChange={(e) => onChange('minPrice', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="sr-only">
              Max price
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              placeholder="Max ₹"
              value={filters.maxPrice}
              onChange={(e) => onChange('maxPrice', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="filter-start-date" className="text-xs font-medium text-[#64748B]">
            From:
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => onChange('startDate', e.target.value)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          <label htmlFor="filter-end-date" className="text-xs font-medium text-[#64748B] ml-1">
            To:
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => onChange('endDate', e.target.value)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={onClear}>
              <X className="h-4 w-4" />
              Clear Filters
            </Button>
          )}
          <Button type="submit" size="sm">
            Apply Filters
          </Button>
        </div>
      </div>
    </form>
  );
}
