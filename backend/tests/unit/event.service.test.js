import { jest } from '@jest/globals';

const mockEventRepo = {
  findByCode: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findUpcoming: jest.fn(),
  search: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

jest.unstable_mockModule('../../src/repositories/event.repository.js', () => ({
  eventRepository: mockEventRepo,
}));

const { eventService } = await import('../../src/services/event.service.js');

describe('Event Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createEvent', () => {
    it('should create an event when eventCode is unique', async () => {
      mockEventRepo.findByCode.mockResolvedValue(null);
      mockEventRepo.create.mockResolvedValue({
        id: 'evt-1',
        eventCode: 'EVT-101',
        name: 'Rock Concert',
        venue: 'Arena',
        category: 'concert',
        dateTime: new Date('2027-05-01T18:00:00Z'),
        ticketPrice: '50.00',
        availableSeats: 100,
      });

      const result = await eventService.createEvent({
        eventCode: 'EVT-101',
        name: 'Rock Concert',
        venue: 'Arena',
        category: 'concert',
        dateTime: '2027-05-01T18:00:00Z',
        ticketPrice: 50,
        availableSeats: 100,
      });

      expect(mockEventRepo.findByCode).toHaveBeenCalledWith('EVT-101');
      expect(mockEventRepo.create).toHaveBeenCalledTimes(1);
      expect(result.eventCode).toBe('EVT-101');
    });

    it('should throw ConflictError when eventCode already exists', async () => {
      mockEventRepo.findByCode.mockResolvedValue({ id: 'evt-1', eventCode: 'EVT-101' });

      await expect(
        eventService.createEvent({
          eventCode: 'EVT-101',
          name: 'Duplicate Concert',
          venue: 'Arena',
          category: 'concert',
          dateTime: '2027-05-01T18:00:00Z',
          ticketPrice: 50,
          availableSeats: 100,
        })
      ).rejects.toThrow('Event code already exists');
    });
  });

  describe('listUpcomingEvents', () => {
    it('should return upcoming events', async () => {
      const events = [{ id: 'evt-1', name: 'Future Event' }];
      mockEventRepo.findUpcoming.mockResolvedValue(events);

      const result = await eventService.listUpcomingEvents();

      expect(mockEventRepo.findUpcoming).toHaveBeenCalledTimes(1);
      expect(result).toEqual(events);
    });
  });

  describe('updateEvent', () => {
    it('should throw NotFoundError if event does not exist', async () => {
      mockEventRepo.findById.mockResolvedValue(null);

      await expect(eventService.updateEvent('missing-id', { name: 'New Name' })).rejects.toThrow(
        'Event not found'
      );
    });

    it('should throw ConflictError if updating eventCode to an existing code of another event', async () => {
      mockEventRepo.findById.mockResolvedValue({ id: 'evt-1', eventCode: 'EVT-101' });
      mockEventRepo.findByCode.mockResolvedValue({ id: 'evt-2', eventCode: 'EVT-202' });

      await expect(
        eventService.updateEvent('evt-1', { eventCode: 'EVT-202' })
      ).rejects.toThrow('Event code already exists');
    });

    it('should update event successfully', async () => {
      mockEventRepo.findById.mockResolvedValue({ id: 'evt-1', eventCode: 'EVT-101' });
      mockEventRepo.update.mockResolvedValue({ id: 'evt-1', name: 'Updated Concert' });

      const result = await eventService.updateEvent('evt-1', { name: 'Updated Concert' });

      expect(result.name).toBe('Updated Concert');
    });
  });

  describe('deleteEvent', () => {
    it('should throw NotFoundError if event does not exist', async () => {
      mockEventRepo.findById.mockResolvedValue(null);

      await expect(eventService.deleteEvent('missing-id')).rejects.toThrow('Event not found');
    });

    it('should delete event successfully', async () => {
      mockEventRepo.findById.mockResolvedValue({ id: 'evt-1' });
      mockEventRepo.delete.mockResolvedValue({ id: 'evt-1' });

      await eventService.deleteEvent('evt-1');
      expect(mockEventRepo.delete).toHaveBeenCalledWith('evt-1');
    });
  });
});
