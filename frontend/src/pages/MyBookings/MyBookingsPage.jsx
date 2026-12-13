import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { bookingService } from '../../services/bookingService.js';
import { getErrorMessage } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatCurrency, formatDate, formatTime, isEventPast } from '../../utils/formatters.js';
import { Button } from '../../components/common/Button.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState, ErrorState } from '../../components/common/States.jsx';

export function MyBookingsPage() {
  const { addToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingService.cancelBooking(cancelTarget.id);
      addToast('Booking cancelled and seats restored.', 'success');
      setCancelTarget(null);
      await fetchBookings();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setCancelling(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  if (loading) return <LoadingSpinner label="Loading your bookings..." />;
  if (error) return <ErrorState message={error} onRetry={fetchBookings} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">My Bookings</h1>
          <p className="text-sm text-[#64748B]">View and manage your event ticket reservations.</p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          {['all', 'confirmed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === tab
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            filter === 'all'
              ? "You haven't booked any events yet."
              : `You have no ${filter} bookings.`
          }
          actionLabel="Explore Events"
          onAction={() => (window.location.href = '/')}
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const past = isEventPast(booking.event?.dateTime);
            const canCancel = booking.status === 'confirmed' && !past;

            return (
              <div
                key={booking.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-semibold text-[#0F172A]">
                      {booking.event?.name || 'Event'}
                    </h2>
                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
                      {booking.event?.venue}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
                      {formatDate(booking.event?.dateTime)} at {formatTime(booking.event?.dateTime)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Ticket className="h-3.5 w-3.5 text-[#94A3B8]" />
                      {booking.ticketsCount} {booking.ticketsCount === 1 ? 'ticket' : 'tickets'}
                    </span>
                  </div>

                  <p className="text-xs text-[#94A3B8]">
                    Booked on {formatDate(booking.bookingDate)}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                  <p className="text-lg font-bold text-[#0F172A]">
                    {formatCurrency(booking.totalPrice)}
                  </p>
                  {canCancel && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setCancelTarget(booking)}
                    >
                      Cancel Booking
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel Booking"
        message={`Are you sure you want to cancel your ${cancelTarget?.ticketsCount} ticket(s) for "${cancelTarget?.event?.name}"? Your seats will be released.`}
        confirmLabel="Yes, Cancel Booking"
      />
    </div>
  );
}
