import { bookingService } from '../services/booking.service.js';

export const bookingController = {
  async book(req, res, next) {
    try {
      const booking = await bookingService.bookTickets(
        req.user.userId,
        req.params.id,
        req.body.tickets
      );
      return res.status(201).json({ success: true, data: booking });
    } catch (error) {
      return next(error);
    }
  },

  async addSeats(req, res, next) {
    try {
      const event = await bookingService.addSeats(req.params.id, req.body.seats);
      return res.status(200).json({ success: true, data: event });
    } catch (error) {
      return next(error);
    }
  },

  async myBookings(req, res, next) {
    try {
      const bookings = await bookingService.getMyBookings(req.user.userId);
      return res.status(200).json({ success: true, data: bookings });
    } catch (error) {
      return next(error);
    }
  },

  async cancel(req, res, next) {
    try {
      const booking = await bookingService.cancelBooking(req.user.userId, req.params.id);
      return res.status(200).json({ success: true, data: booking });
    } catch (error) {
      return next(error);
    }
  },
};
