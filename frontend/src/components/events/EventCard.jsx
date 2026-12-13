import { Calendar, Clock, MapPin, Users, Music, Briefcase, Trophy, Theater } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatDate, formatTime, isEventPast } from '../../utils/formatters.js';
import { Button } from '../common/Button.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';

const categoryMeta = {
  concert: { icon: Music, bg: 'bg-blue-50 text-[#2563EB]' },
  conference: { icon: Briefcase, bg: 'bg-indigo-50 text-indigo-600' },
  sports: { icon: Trophy, bg: 'bg-emerald-50 text-[#16A34A]' },
  theatre: { icon: Theater, bg: 'bg-amber-50 text-[#D97706]' },
};

export function EventCard({ event }) {
  const past = isEventPast(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const disabled = past || soldOut;

  const meta = categoryMeta[event.category?.toLowerCase()] || {
    icon: Calendar,
    bg: 'bg-slate-100 text-[#64748B]',
  };
  const CategoryIcon = meta.icon;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white overflow-hidden transition-all hover:border-slate-300 hover:shadow-md">
      <div className="h-1.5 w-full bg-[#2563EB]/80 group-hover:bg-[#2563EB] transition-colors" />
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${meta.bg}`}
            >
              <CategoryIcon className="h-3.5 w-3.5" />
              {event.category}
            </span>
            {past ? (
              <StatusBadge status="past" />
            ) : soldOut ? (
              <StatusBadge status="soldout" />
            ) : event.availableSeats <= 5 ? (
              <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-[#D97706]">
                Only {event.availableSeats} left
              </span>
            ) : null}
          </div>

          <h3 className="text-lg font-semibold text-[#0F172A] line-clamp-1">{event.name}</h3>
          <p className="mt-0.5 text-xs font-mono text-[#94A3B8]">{event.eventCode}</p>

          <div className="mt-4 space-y-2 text-sm text-[#64748B]">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              <span>{formatDate(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              <span>{formatTime(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              <span>
                {soldOut ? '0 seats left' : `${event.availableSeats} seats left`}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-[#94A3B8]">Ticket price</p>
            <p className="text-lg font-bold text-[#0F172A]">{formatCurrency(event.ticketPrice)}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link to={`/events/${event.id}`} state={{ event }}>
              <Button variant="secondary" size="sm">
                Details
              </Button>
            </Link>
            {disabled ? (
              <Button variant="primary" size="sm" disabled>
                {past ? 'Ended' : 'Sold Out'}
              </Button>
            ) : (
              <Link to={`/events/${event.id}`} state={{ event }}>
                <Button variant="primary" size="sm">
                  Book
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
