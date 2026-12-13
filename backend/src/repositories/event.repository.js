import prisma from '../config/prisma.js';

export const eventRepository = {
  findByCode: (eventCode) =>
    prisma.event.findUnique({
      where: { eventCode },
    }),

  findById: (id) =>
    prisma.event.findUnique({
      where: { id },
    }),

  create: (data) =>
    prisma.event.create({
      data,
    }),

  findUpcoming: () =>
    prisma.event.findMany({
      where: {
        dateTime: { gte: new Date() },
      },
      orderBy: { dateTime: 'asc' },
    }),

  search: (filters) => {
    const where = {};

    if (filters.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }
    if (filters.venue) {
      where.venue = { contains: filters.venue, mode: 'insensitive' };
    }
    if (filters.category) {
      where.category = { equals: filters.category, mode: 'insensitive' };
    }
    if (filters.startDate || filters.endDate) {
      where.dateTime = {};
      if (filters.startDate) {
        where.dateTime.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.dateTime.lte = new Date(filters.endDate);
      }
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.ticketPrice = {};
      if (filters.minPrice !== undefined) {
        where.ticketPrice.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.ticketPrice.lte = filters.maxPrice;
      }
    }

    return prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });
  },

  update: (id, data) =>
    prisma.event.update({
      where: { id },
      data,
    }),

  delete: (id) =>
    prisma.event.delete({
      where: { id },
    }),
};
