import { jest } from '@jest/globals';

const mockTx = {
  event: {
    findUnique: jest.fn(),
    updateMany: jest.fn(),
    update: jest.fn(),
  },
  booking: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

const mockPrisma = {
  $transaction: jest.fn((cb) => cb(mockTx)),
  booking: {
    findMany: jest.fn(),
  },
  event: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

jest.unstable_mockModule('../../src/config/prisma.js', () => ({
  default: mockPrisma,
}));

const { bookingService } = await import('../../src/services/booking.service.js');

describe('Booking Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('bookTickets', () => {
    const futureDate = new Date(Date.now() + 86400000);
    const pastDate = new Date(Date.now() - 86400000);

    it('should reject ticket quantity less than 1 or non-integer', async () => {
      await expect(bookingService.bookTickets('u1', 'e1', 0)).rejects.toThrow(
        'Ticket quantity must be a whole number of at least 1'
      );
      await expect(bookingService.bookTickets('u1', 'e1', 1.5)).rejects.toThrow(
        'Ticket quantity must be a whole number of at least 1'
      );
    });

    it('should throw NotFoundError if event does not exist', async () => {
      mockTx.event.findUnique.mockResolvedValue(null);

      await expect(bookingService.bookTickets('u1', 'missing', 2)).rejects.toThrow(
        'Event not found'
      );
    });

    it('should throw BadRequestError if event is in the past', async () => {
      mockTx.event.findUnique.mockResolvedValue({
        id: 'e1',
        dateTime: pastDate,
        ticketPrice: '100.00',
        availableSeats: 10,
      });

      await expect(bookingService.bookTickets('u1', 'e1', 2)).rejects.toThrow(
        'Past events cannot be booked'
      );
    });

    it('should throw BadRequestError when insufficient seats are available (atomic check)', async () => {
      mockTx.event.findUnique.mockResolvedValue({
        id: 'e1',
        dateTime: futureDate,
        ticketPrice: '100.00',
        availableSeats: 5,
      });
      mockTx.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(bookingService.bookTickets('u1', 'e1', 6)).rejects.toThrow(
        'Insufficient available seats'
      );
      expect(mockTx.booking.create).not.toHaveBeenCalled();
    });

    it('should book tickets, calculate totalPrice, and decrement seats atomically', async () => {
      mockTx.event.findUnique.mockResolvedValue({
        id: 'e1',
        dateTime: futureDate,
        ticketPrice: '49.50',
        availableSeats: 10,
      });
      mockTx.event.updateMany.mockResolvedValue({ count: 1 });
      mockTx.booking.create.mockResolvedValue({
        id: 'b1',
        userId: 'u1',
        eventId: 'e1',
        ticketsCount: 3,
        totalPrice: '148.50',
        status: 'confirmed',
      });

      const booking = await bookingService.bookTickets('u1', 'e1', 3);

      expect(mockTx.event.updateMany).toHaveBeenCalledWith({
        where: { id: 'e1', availableSeats: { gte: 3 } },
        data: { availableSeats: { decrement: 3 } },
      });
      expect(mockTx.booking.create).toHaveBeenCalledWith({
        data: {
          userId: 'u1',
          eventId: 'e1',
          ticketsCount: 3,
          totalPrice: 148.5,
          status: 'confirmed',
        },
      });
      expect(booking.status).toBe('confirmed');
    });
  });

  describe('getMyBookings', () => {
    it('should return bookings for the given user', async () => {
      const bookings = [{ id: 'b1', userId: 'u1' }];
      mockPrisma.booking.findMany.mockResolvedValue(bookings);

      const result = await bookingService.getMyBookings('u1');

      expect(mockPrisma.booking.findMany).toHaveBeenCalledWith({
        where: { userId: 'u1' },
        include: { event: true },
        orderBy: { bookingDate: 'desc' },
      });
      expect(result).toEqual(bookings);
    });
  });

  describe('cancelBooking', () => {
    const futureDate = new Date(Date.now() + 86400000);
    const pastDate = new Date(Date.now() - 86400000);

    it('should throw NotFoundError if booking does not exist', async () => {
      mockTx.booking.findUnique.mockResolvedValue(null);

      await expect(bookingService.cancelBooking('u1', 'missing')).rejects.toThrow(
        'Booking not found'
      );
    });

    it('should throw ForbiddenError if user is not the booking owner', async () => {
      mockTx.booking.findUnique.mockResolvedValue({
        id: 'b1',
        userId: 'u2',
        status: 'confirmed',
        event: { dateTime: futureDate },
      });

      await expect(bookingService.cancelBooking('u1', 'b1')).rejects.toThrow(
        'You are not authorized to cancel this booking'
      );
    });

    it('should throw BadRequestError if booking is already cancelled', async () => {
      mockTx.booking.findUnique.mockResolvedValue({
        id: 'b1',
        userId: 'u1',
        status: 'cancelled',
        event: { dateTime: futureDate },
      });

      await expect(bookingService.cancelBooking('u1', 'b1')).rejects.toThrow(
        'Booking is already cancelled'
      );
    });

    it('should throw BadRequestError if event has already started', async () => {
      mockTx.booking.findUnique.mockResolvedValue({
        id: 'b1',
        userId: 'u1',
        status: 'confirmed',
        event: { dateTime: pastDate },
      });

      await expect(bookingService.cancelBooking('u1', 'b1')).rejects.toThrow(
        'Cannot cancel booking after event has started'
      );
    });

    it('should cancel booking and restore seats to event', async () => {
      mockTx.booking.findUnique.mockResolvedValue({
        id: 'b1',
        userId: 'u1',
        eventId: 'e1',
        ticketsCount: 4,
        status: 'confirmed',
        event: { dateTime: futureDate },
      });
      mockTx.booking.update.mockResolvedValue({
        id: 'b1',
        status: 'cancelled',
      });

      const result = await bookingService.cancelBooking('u1', 'b1');

      expect(mockTx.booking.update).toHaveBeenCalledWith({
        where: { id: 'b1' },
        data: { status: 'cancelled' },
      });
      expect(mockTx.event.update).toHaveBeenCalledWith({
        where: { id: 'e1' },
        data: { availableSeats: { increment: 4 } },
      });
      expect(result.status).toBe('cancelled');
    });
  });

  describe('addSeats', () => {
    it('should throw NotFoundError if event does not exist', async () => {
      mockPrisma.event.findUnique.mockResolvedValue(null);

      await expect(bookingService.addSeats('missing', 20)).rejects.toThrow('Event not found');
    });

    it('should increment availableSeats for an event', async () => {
      mockPrisma.event.findUnique.mockResolvedValue({ id: 'e1', availableSeats: 10 });
      mockPrisma.event.update.mockResolvedValue({ id: 'e1', availableSeats: 30 });

      const result = await bookingService.addSeats('e1', 20);

      expect(mockPrisma.event.update).toHaveBeenCalledWith({
        where: { id: 'e1' },
        data: { availableSeats: { increment: 20 } },
      });
      expect(result.availableSeats).toBe(30);
    });
  });
});
