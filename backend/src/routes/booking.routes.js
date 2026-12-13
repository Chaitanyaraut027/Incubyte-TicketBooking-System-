import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/me', bookingController.myBookings);
router.post('/:id/cancel', bookingController.cancel);

export default router;
