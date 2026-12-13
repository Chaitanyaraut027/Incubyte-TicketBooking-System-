import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { MyBookingsPage } from '../pages/MyBookings/MyBookingsPage.jsx';
import { bookingService } from '../services/bookingService.js';

vi.mock('../services/bookingService.js', () => ({
  bookingService: {
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

const renderMyBookings = () =>
  render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <MyBookingsPage />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays bookings and allows cancelling a confirmed upcoming booking', async () => {
    const user = userEvent.setup();
    bookingService.getMyBookings.mockResolvedValue([
      {
        id: 'b1',
        ticketsCount: 2,
        totalPrice: '1000',
        bookingDate: '2026-12-01T10:00:00Z',
        status: 'confirmed',
        event: {
          id: 'e1',
          name: 'Jazz Festival',
          venue: 'City Park',
          dateTime: '2027-08-01T18:00:00Z',
        },
      },
    ]);
    bookingService.cancelBooking.mockResolvedValue({ id: 'b1', status: 'cancelled' });

    renderMyBookings();

    expect(await screen.findByText('Jazz Festival')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /cancel booking/i }));
    await user.click(screen.getByRole('button', { name: /yes, cancel booking/i }));

    await waitFor(() => {
      expect(bookingService.cancelBooking).toHaveBeenCalledWith('b1');
    });
  });
});
