import { eventService } from '../services/event.service.js';

export const eventController = {
  async create(req, res, next) {
    try {
      const event = await eventService.createEvent(req.body);
      return res.status(201).json({ success: true, data: event });
    } catch (error) {
      return next(error);
    }
  },

  async listUpcoming(_req, res, next) {
    try {
      const events = await eventService.listUpcomingEvents();
      return res.status(200).json({ success: true, data: events });
    } catch (error) {
      return next(error);
    }
  },

  async search(req, res, next) {
    try {
      const events = await eventService.searchEvents(req.query);
      return res.status(200).json({ success: true, data: events });
    } catch (error) {
      return next(error);
    }
  },

  async update(req, res, next) {
    try {
      const event = await eventService.updateEvent(req.params.id, req.body);
      return res.status(200).json({ success: true, data: event });
    } catch (error) {
      return next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await eventService.deleteEvent(req.params.id);
      return res.status(200).json({ success: true, message: 'Event deleted' });
    } catch (error) {
      return next(error);
    }
  },
};
