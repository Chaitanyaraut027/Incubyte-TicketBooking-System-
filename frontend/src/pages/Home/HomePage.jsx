import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { eventService } from '../../services/eventService.js';
import { getErrorMessage } from '../../services/api.js';
import { EventCard } from '../../components/events/EventCard.jsx';
import { FilterPanel } from '../../components/events/FilterPanel.jsx';
import { SkeletonGrid } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState, ErrorState } from '../../components/common/States.jsx';
import { Button } from '../../components/common/Button.jsx';

const initialFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasActiveFilters = Object.values(filters).some((v) => v !== '');

  const fetchUpcoming = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await eventService.getUpcoming();
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchUpcoming();
  }, [fetchUpcoming]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventService.search(filters);
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setFilters(initialFilters);
    fetchUpcoming();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
          Discover events worth experiencing.
        </h1>
        <p className="text-base text-[#64748B] max-w-2xl">
          Browse upcoming concerts, conferences, sports, and theatre shows. Book your seats
          instantly.
        </p>
      </section>

      {!isAuthenticated ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Sign in to explore and book events
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Create an account or sign in to view live event availability and book tickets.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/login">
              <Button variant="secondary">Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary">Create Account</Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <FilterPanel
            filters={filters}
            onChange={handleFilterChange}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {loading ? (
            <SkeletonGrid count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchUpcoming} />
          ) : events.length === 0 ? (
            <EmptyState
              title="No events found"
              description={
                hasActiveFilters
                  ? 'No events match your current search filters. Try clearing or adjusting them.'
                  : 'There are no upcoming events available right now.'
              }
              actionLabel={hasActiveFilters ? 'Clear Filters' : undefined}
              onAction={hasActiveFilters ? handleClearFilters : undefined}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
