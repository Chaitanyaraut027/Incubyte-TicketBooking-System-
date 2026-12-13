import prisma from '../config/prisma.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors.js';

export const bookingService = {
  async bookTickets(userId, eventId, tickets) {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new BadRequestError('Ticket quantity must be a whole number of at least 1');
    }

    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new NotFoundError('Event not found');
      }

      if (new Date(event.dateTime) <= new Date()) {
        throw new BadRequestError('Past events cannot be booked');
      }

      // Atomic seat decrement prevents overselling under concurrent requests
      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          availableSeats: { gte: tickets },
        },
        data: {
          availableSeats: { decrement: tickets },
        },
      });

      if (updated.count === 0) {
        throw new BadRequestError('Insufficient available seats');
      }

      const totalPrice = Number(event.ticketPrice) * tickets;

      return tx.booking.create({
        data: {
          userId,
          eventId,
          ticketsCount: tickets,
          totalPrice,
          status: 'confirmed',
        },
      });
    });
  },

  async getMyBookings(userId) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookingDate: 'desc' },
    });
  },

  async cancelBooking(userId, bookingId) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!booking) {
        throw new NotFoundError('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError('You are not authorized to cancel this booking');
      }

      if (booking.status === 'cancelled') {
        throw new BadRequestError('Booking is already cancelled');
      }

      if (new Date(booking.event.dateTime) <= new Date()) {
        throw new BadRequestError('Cannot cancel booking after event has started');
      }

      const cancelledBooking = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'cancelled' },
      });

      await tx.event.update({
        where: { id: booking.eventId },
        data: { availableSeats: { increment: booking.ticketsCount } },
      });

      return cancelledBooking;
    });
  },

  async addSeats(eventId, seats) {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new BadRequestError('Seats must be a whole number of at least 1');
    }

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    return prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: { increment: seats } },
    });
  },
};
