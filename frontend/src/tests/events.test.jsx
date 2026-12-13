import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { HomePage } from '../pages/Home/HomePage.jsx';
import { eventService } from '../services/eventService.js';

vi.mock('../services/eventService.js', () => ({
  eventService: {
    getUpcoming: vi.fn(),
    search: vi.fn(),
  },
}));

const renderHome = () =>
  render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <HomePage />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

describe('Event Discovery (HomePage)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Alice', role: 'USER' }));
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders upcoming events from the API', async () => {
    eventService.getUpcoming.mockResolvedValue([
      {
        id: 'e1',
        eventCode: 'EVT-1',
        name: 'Indie Rock Night',
        venue: 'Mumbai Arena',
        category: 'concert',
        dateTime: '2027-07-10T19:00:00Z',
        ticketPrice: '500',
        availableSeats: 40,
      },
    ]);

    renderHome();

    expect(await screen.findByText('Indie Rock Night')).toBeInTheDocument();
    expect(screen.getByText('Mumbai Arena')).toBeInTheDocument();
    expect(screen.getByText(/40 seats left/i)).toBeInTheDocument();
  });

  it('disables Book button when event is sold out', async () => {
    eventService.getUpcoming.mockResolvedValue([
      {
        id: 'e2',
        eventCode: 'EVT-2',
        name: 'Sold Out Show',
        venue: 'Delhi Hall',
        category: 'theatre',
        dateTime: '2027-07-10T19:00:00Z',
        ticketPrice: '800',
        availableSeats: 0,
      },
    ]);

    renderHome();

    expect(await screen.findByText('Sold Out Show')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('calls eventService.search when applying filters and clears filters', async () => {
    const user = userEvent.setup();
    eventService.getUpcoming.mockResolvedValue([]);
    eventService.search.mockResolvedValue([
      {
        id: 'e3',
        eventCode: 'EVT-3',
        name: 'Tech Conf 2027',
        venue: 'Bengaluru',
        category: 'conference',
        dateTime: '2027-08-15T10:00:00Z',
        ticketPrice: '1200',
        availableSeats: 100,
      },
    ]);

    renderHome();

    await user.type(screen.getByPlaceholderText(/search by event name/i), 'Tech');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(eventService.search).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Tech' })
      );
    });
    expect(await screen.findByText('Tech Conf 2027')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    await waitFor(() => {
      expect(eventService.getUpcoming).toHaveBeenCalledTimes(2);
    });
  });
});
