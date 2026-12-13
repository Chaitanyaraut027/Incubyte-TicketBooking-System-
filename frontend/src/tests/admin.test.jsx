import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AdminDashboardPage } from '../pages/AdminDashboard/AdminDashboardPage.jsx';
import { eventService } from '../services/eventService.js';
import { bookingService } from '../services/bookingService.js';

vi.mock('../services/eventService.js', () => ({
  eventService: {
    search: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock('../services/bookingService.js', () => ({
  bookingService: {
    addSeats: vi.fn(),
  },
}));

const renderAdmin = () =>
  render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <AdminDashboardPage />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays event stats and allows adding seats', async () => {
    const user = userEvent.setup();
    eventService.search.mockResolvedValue([
      {
        id: 'e1',
        eventCode: 'EVT-1',
        name: 'Tech Summit',
        venue: 'Expo Center',
        category: 'conference',
        dateTime: '2027-10-01T10:00:00Z',
        ticketPrice: '1500',
        availableSeats: 25,
      },
    ]);
    bookingService.addSeats.mockResolvedValue({ id: 'e1', availableSeats: 35 });

    renderAdmin();

    expect(await screen.findByText('Tech Summit')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /add seats to tech summit/i }));
    await user.click(screen.getByRole('button', { name: /^add seats$/i }));

    await waitFor(() => {
      expect(bookingService.addSeats).toHaveBeenCalledWith('e1', 10);
    });
  });
});
