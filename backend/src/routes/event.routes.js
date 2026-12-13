import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller.js';
import { eventController } from '../controllers/event.controller.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { addSeatsSchema, bookTicketsSchema } from '../validators/booking.validator.js';
import {
  createEventSchema,
  searchEventQuerySchema,
  updateEventSchema,
} from '../validators/event.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', eventController.listUpcoming);
router.get('/search', validate(searchEventQuerySchema, 'query'), eventController.search);
router.post('/', authorizeAdmin, validate(createEventSchema), eventController.create);
router.put('/:id', authorizeAdmin, validate(updateEventSchema), eventController.update);
router.delete('/:id', authorizeAdmin, eventController.remove);
router.post('/:id/book', validate(bookTicketsSchema), bookingController.book);
router.post('/:id/add-seats', authorizeAdmin, validate(addSeatsSchema), bookingController.addSeats);

export default router;
