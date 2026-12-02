import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import validateBody from "../../middleware/validate";
import {
  validateCreateEvent,
  validateUpdateEvent,
} from "./event.validation";
import { USER_ROLE } from "../../types";

const router = Router();

// POST /api/v1/events (organizer only)
router.post(
  "/",
  auth(USER_ROLE.organizer),
  validateBody(validateCreateEvent),
  eventController.createEvent,
);

// GET /api/v1/events (public, optional ?search=)
router.get("/", eventController.getAllEvents);

// GET /api/v1/events/:id (public)
router.get("/:id", eventController.getSingleEvent);

// PATCH /api/v1/events/:id (owner organizer)
router.patch(
  "/:id",
  auth(USER_ROLE.organizer),
  validateBody(validateUpdateEvent),
  eventController.updateEvent,
);

// DELETE /api/v1/events/:id (owner organizer)
router.delete("/:id", auth(USER_ROLE.organizer), eventController.deleteEvent);

export const eventRoute = router;