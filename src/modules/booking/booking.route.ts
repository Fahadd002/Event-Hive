import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";
import validateBody from "../../middleware/validate";
import { validateBooking } from "./booking.validation";
import { USER_ROLE } from "../../types";

const router = Router();

// POST /api/v1/bookings (attendee or organizer)
router.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  validateBody(validateBooking),
  bookingController.bookTickets,
);

// GET /api/v1/bookings (own bookings)
router.get(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.getUserBookings,
);

// PATCH /api/v1/bookings/:id/cancel (owner)
router.patch(
  "/:id/cancel",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.cancelBooking,
);

export const bookingRoute = router;