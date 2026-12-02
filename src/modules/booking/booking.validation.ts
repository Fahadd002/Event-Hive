import { AppError, type ValidationError } from "../../utils/AppError";

const toInteger = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number(value);
  }
  return null;
};

export const validateBooking = (body: unknown): void => {
  const errors: ValidationError[] = [];
  const data = (body ?? {}) as Record<string, unknown>;

  const eventId = toInteger(data.event_id);
  if (eventId === null || eventId <= 0) {
    errors.push({
      field: "event_id",
      message: "A valid event_id is required",
    });
  }

  const tickets = toInteger(data.tickets_booked);
  if (tickets === null || tickets <= 0) {
    errors.push({
      field: "tickets_booked",
      message: "tickets_booked must be an integer of at least 1",
    });
  }

  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
};