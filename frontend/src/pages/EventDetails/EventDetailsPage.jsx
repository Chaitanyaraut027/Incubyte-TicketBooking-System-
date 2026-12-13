import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, Minus, Plus, CheckCircle2, Users } from 'lucide-react';
import { eventService } from '../../services/eventService.js';
import { bookingService } from '../../services/bookingService.js';
import { getErrorMessage } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatCurrency, formatDate, formatTime, isEventPast } from '../../utils/formatters.js';
import { Button } from '../../components/common/Button.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { ErrorState } from '../../components/common/States.jsx';

export function EventDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [event, setEvent] = useState(location.state?.event || null);
  const [loading, setLoading] = useState(!location.state?.event);
  const [error, setError] = useState('');
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (event) return;
    const loadEvent = async () => {
      setLoading(true);
      setError('');
      try {
        const list = await eventService.getUpcoming();
        const found = list.find((item) => item.id === id);
        if (!found) {
          setError('Event not found or has already ended.');
        } else {
          setEvent(found);
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, event]);

  if (loading) return <LoadingSpinner label="Loading event details..." />;
  if (error) return <ErrorState message={error} onRetry={() => navigate('/')} />;
  if (!event) return null;

  const past = isEventPast(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const disabled = past || soldOut;
  const totalPrice = Number(event.ticketPrice) * tickets;

  const handleConfirmBooking = async () => {
    setBookingError('');
    setSubmitting(true);
    try {
      const booking = await bookingService.bookTickets(event.id, tickets);
      setConfirmedBooking(booking);
      setEvent((prev) => ({
        ...prev,
        availableSeats: prev.availableSeats - tickets,
      }));
      addToast('Tickets booked successfully!', 'success');
    } catch (err) {
      setBookingError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <div className="rounded-xl border border-green-200 bg-white p-6 sm:p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#16A34A]" />
          <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">Booking Confirmed</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Your seats for <strong className="text-[#0F172A]">{event.name}</strong> are reserved.
          </p>

          <div className="mt-6 rounded-lg bg-[#F8FAFC] border border-slate-200 p-4 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Tickets</span>
              <span className="font-medium text-[#0F172A]">{confirmedBooking.ticketsCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Booking Amount</span>
              <span className="font-bold text-[#0F172A]">
                {formatCurrency(confirmedBooking.totalPrice)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Status</span>
              <StatusBadge status={confirmedBooking.status} />
            </div>
          </div>

          <p className="mt-3 text-xs text-[#94A3B8]">
            Note: Displayed total is the booking amount, not a processed payment receipt.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/my-bookings">
              <Button variant="primary" className="w-full sm:w-auto">
                View My Bookings
              </Button>
            </Link>
            <Link to="/">
              <Button variant="secondary" className="w-full sm:w-auto">
                Explore More Events
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-medium text-[#2563EB] capitalize">
              {event.category}
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#0F172A]">{event.name}</h1>
            <p className="mt-1 text-xs font-mono text-[#94A3B8]">Code: {event.eventCode}</p>
          </div>
          {past ? (
            <StatusBadge status="past" />
          ) : soldOut ? (
            <StatusBadge status="soldout" />
          ) : (
            <StatusBadge status="upcoming" />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg bg-[#F8FAFC] p-4 border border-slate-200 text-sm">
          <div className="flex items-center gap-2.5 text-[#0F172A]">
            <MapPin className="h-4 w-4 text-[#2563EB]" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2.5 text-[#0F172A]">
            <Calendar className="h-4 w-4 text-[#2563EB]" />
            <span>{formatDate(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2.5 text-[#0F172A]">
            <Clock className="h-4 w-4 text-[#2563EB]" />
            <span>{formatTime(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2.5 text-[#0F172A]">
            <Users className="h-4 w-4 text-[#2563EB]" />
            <span>{event.availableSeats} seats available</span>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#0F172A]">Number of Tickets</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={disabled || tickets <= 1}
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-base font-semibold text-[#0F172A]">
                {tickets}
              </span>
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={disabled || tickets >= event.availableSeats}
                onClick={() => setTickets((t) => Math.min(event.availableSeats, t + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-[#EFF6FF] p-4 flex items-center justify-between">
            <div className="text-sm text-[#172554]">
              {formatCurrency(event.ticketPrice)} × {tickets} {tickets === 1 ? 'ticket' : 'tickets'}
            </div>
            <div className="text-xl font-bold text-[#172554]">{formatCurrency(totalPrice)}</div>
          </div>

          {bookingError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#DC2626]"
            >
              {bookingError}
            </div>
          )}

          <Button
            onClick={handleConfirmBooking}
            disabled={disabled}
            loading={submitting}
            size="lg"
            className="w-full"
          >
            {past ? 'Event Has Ended' : soldOut ? 'Sold Out' : 'Confirm Booking'}
          </Button>
        </div>
      </div>
    </div>
  );
}
