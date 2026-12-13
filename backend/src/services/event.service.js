import { eventRepository } from '../repositories/event.repository.js';
import { ConflictError, NotFoundError } from '../utils/errors.js';

export const eventService = {
  async createEvent(data) {
    const existing = await eventRepository.findByCode(data.eventCode);
    if (existing) {
      throw new ConflictError('Event code already exists');
    }

    return eventRepository.create({
      ...data,
      dateTime: new Date(data.dateTime),
    });
  },

  async listUpcomingEvents() {
    return eventRepository.findUpcoming();
  },

  async searchEvents(filters) {
    return eventRepository.search(filters);
  },

  async updateEvent(id, data) {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    if (data.eventCode && data.eventCode !== existing.eventCode) {
      const codeOwner = await eventRepository.findByCode(data.eventCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError('Event code already exists');
      }
    }

    const payload = { ...data };
    if (payload.dateTime) {
      payload.dateTime = new Date(payload.dateTime);
    }

    return eventRepository.update(id, payload);
  },

  async deleteEvent(id) {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    return eventRepository.delete(id);
  },
};
