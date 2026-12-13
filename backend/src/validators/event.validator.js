import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(2, 'Event code is required'),
  name: z.string().trim().min(2, 'Event name is required'),
  venue: z.string().trim().min(2, 'Venue is required'),
  category: z.string().trim().min(2, 'Category is required'),
  dateTime: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Valid ISO dateTime is required',
  }),
  ticketPrice: z.coerce.number().nonnegative('Ticket price must be non-negative'),
  availableSeats: z.coerce.number().int().min(0, 'Available seats must be at least 0'),
});

export const updateEventSchema = createEventSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export const searchEventQuerySchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), { message: 'Invalid startDate' })
    .optional(),
  endDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), { message: 'Invalid endDate' })
    .optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
});
