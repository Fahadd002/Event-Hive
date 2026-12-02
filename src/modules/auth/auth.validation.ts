import { AppError, type ValidationError } from "../../utils/AppError";

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const validateSignup = (body: unknown): void => {
  const errors: ValidationError[] = [];
  const data = (body ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(data.name)) {
    errors.push({ field: "name", message: "Name is required" });
  }

  if (!isNonEmptyString(data.email)) {
    errors.push({ field: "email", message: "Email is required" });
  }

  if (!isNonEmptyString(data.password)) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (data.role !== undefined) {
    if (data.role !== "attendee" && data.role !== "organizer") {
      errors.push({
        field: "role",
        message: "Role must be either attendee or organizer",
      });
    }
  }

  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
};

export const validateLogin = (body: unknown): void => {
  const errors: ValidationError[] = [];
  const data = (body ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(data.email)) {
    errors.push({ field: "email", message: "Email is required" });
  }

  if (!isNonEmptyString(data.password)) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
};