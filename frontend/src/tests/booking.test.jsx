import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { EventDetailsPage } from '../pages/EventDetails/EventDetailsPage.jsx';
import { bookingService } from '../services/bookingService.js';

vi.mock('../services/bookingService.js', () => ({
  bookingService: {
    bookTickets: vi.fn(),
  },
}));

vi.mock('../services/eventService.js', () => ({
  eventService: {
    getUpcoming: vi.fn(),
  },
}));

const sampleEvent = {
  id: 'e1',
  eventCode: 'EVT-101',
  name: 'Symphony Night',
  venue: 'Grand Theatre',
  category: 'concert',
  dateTime: '2027-09-01T19:00:00Z',
  ticketPrice: '500',
  availableSeats: 5,
};

const renderDetails = (event = sampleEvent) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: `/events/${event.id}`, state: { event } }]}>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/events/:id" element={<EventDetailsPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

describe('EventDetailsPage & Booking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Alice', role: 'USER' }));
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('calculates total price as ticketPrice * quantity and confirms booking', async () => {
    const user = userEvent.setup();
    bookingService.bookTickets.mockResolvedValue({
      id: 'b1',
      ticketsCount: 2,
      totalPrice: '1000',
      status: 'confirmed',
    });

    renderDetails();

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByText(/₹1,000/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookingService.bookTickets).toHaveBeenCalledWith('e1', 2);
    });
    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
  });

  it('disables Confirm Booking when event is sold out', () => {
    renderDetails({ ...sampleEvent, availableSeats: 0 });
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });
});
