import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Armchair } from 'lucide-react';
import { eventService } from '../../services/eventService.js';
import { bookingService } from '../../services/bookingService.js';
import { getErrorMessage } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { EVENT_CATEGORIES, formatCurrency, formatDate } from '../../utils/formatters.js';
import { Button } from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState, ErrorState } from '../../components/common/States.jsx';

const emptyEventForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  date: '',
  time: '18:00',
  ticketPrice: '',
  availableSeats: '',
};

export function AdminDashboardPage() {
  const { addToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form, setForm] = useState(emptyEventForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [seatTarget, setSeatTarget] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState('10');
  const [addingSeats, setAddingSeats] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventService.search({});
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const openCreate = () => {
    setEditingEvent(null);
    setForm(emptyEventForm);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (evt) => {
    const d = new Date(evt.dateTime);
    setEditingEvent(evt);
    setForm({
      eventCode: evt.eventCode,
      name: evt.name,
      venue: evt.venue,
      category: evt.category,
      date: d.toISOString().slice(0, 10),
      time: d.toISOString().slice(11, 16),
      ticketPrice: String(evt.ticketPrice),
      availableSeats: String(evt.availableSeats),
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.eventCode || !form.name || !form.venue || !form.date || !form.ticketPrice) {
      setFormError('Please fill in all required fields.');
      return;
    }

    const payload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(`${form.date}T${form.time || '18:00'}:00Z`).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      availableSeats: Number(form.availableSeats || 0),
    };

    setSaving(true);
    try {
      if (editingEvent) {
        await eventService.update(editingEvent.id, payload);
        addToast('Event updated successfully!', 'success');
      } else {
        await eventService.create(payload);
        addToast('Event created successfully!', 'success');
      }
      setFormOpen(false);
      await fetchEvents();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await eventService.remove(deleteTarget.id);
      addToast('Event deleted.', 'success');
      setDeleteTarget(null);
      await fetchEvents();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSeats = async (e) => {
    e.preventDefault();
    const count = Number(seatsToAdd);
    if (!Number.isInteger(count) || count < 1) {
      addToast('Please enter a positive whole number of seats.', 'error');
      return;
    }
    setAddingSeats(true);
    try {
      await bookingService.addSeats(seatTarget.id, count);
      addToast(`Added ${count} seats to ${seatTarget.name}.`, 'success');
      setSeatTarget(null);
      await fetchEvents();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setAddingSeats(false);
    }
  };

  const totalEvents = events.length;
  const upcomingCount = events.filter((e) => new Date(e.dateTime) > new Date()).length;
  const soldOutCount = events.filter((e) => e.availableSeats <= 0).length;
  const totalSeats = events.reduce((acc, e) => acc + Number(e.availableSeats || 0), 0);

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={fetchEvents} />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Admin Dashboard</h1>
          <p className="text-sm text-[#64748B]">Manage events, ticket pricing, and seat capacity.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Event
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: totalEvents },
          { label: 'Upcoming Events', value: upcomingCount },
          { label: 'Sold-Out Events', value: soldOutCount },
          { label: 'Total Available Seats', value: totalSeats },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <p className="text-xs font-medium text-[#64748B]">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-[#0F172A]">{stat.value}</p>
          </div>
        ))}
      </div>

      {events.length === 0 ? (
        <EmptyState
          title="No events created yet"
          description="Create your first event to start accepting bookings."
          actionLabel="Add Event"
          onAction={openCreate}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Venue</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{evt.eventCode}</td>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">{evt.name}</td>
                  <td className="px-4 py-3 capitalize text-[#64748B]">{evt.category}</td>
                  <td className="px-4 py-3 text-[#64748B]">{evt.venue}</td>
                  <td className="px-4 py-3 text-[#64748B]">{formatDate(evt.dateTime)}</td>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">
                    {formatCurrency(evt.ticketPrice)}
                  </td>
                  <td className="px-4 py-3 text-[#0F172A]">{evt.availableSeats}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSeatTarget(evt);
                          setSeatsToAdd('10');
                        }}
                        aria-label={`Add seats to ${evt.name}`}
                      >
                        <Armchair className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(evt)}
                        aria-label={`Edit ${evt.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(evt)}
                        aria-label={`Delete ${evt.name}`}
                        className="text-[#DC2626] hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingEvent ? 'Edit Event' : 'Add New Event'}
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          {formError && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-[#DC2626]">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Event Code"
              name="eventCode"
              value={form.eventCode}
              onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
              placeholder="EVT-2027"
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="evt-category" className="text-sm font-medium text-[#0F172A]">
                Category
              </label>
              <select
                id="evt-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A]"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Event Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Summer Music Fest"
          />

          <Input
            label="Venue"
            name="venue"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            placeholder="DY Patil Stadium"
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date"
              name="date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <Input
              label="Time (UTC)"
              name="time"
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Ticket Price (₹)"
              name="ticketPrice"
              type="number"
              min="0"
              value={form.ticketPrice}
              onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
            />
            <Input
              label="Available Seats"
              name="availableSeats"
              type="number"
              min="0"
              value={form.availableSeats}
              onChange={(e) => setForm({ ...form, availableSeats: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingEvent ? 'Save Changes' : 'Create Event'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(seatTarget)}
        onClose={() => setSeatTarget(null)}
        title={`Add Seats — ${seatTarget?.name || ''}`}
      >
        <form onSubmit={handleAddSeats} className="space-y-4">
          <Input
            label="Seats to Add"
            name="seatsToAdd"
            type="number"
            min="1"
            value={seatsToAdd}
            onChange={(e) => setSeatsToAdd(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSeatTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={addingSeats}>
              Add Seats
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Event"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Event"
      />
    </div>
  );
}
