import { AppError, type ValidationError } from "../../utils/AppError";

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isValidDate = (value: unknown): boolean =>
  typeof value === "string" && value.trim().length > 0 &&
  !Number.isNaN(Date.parse(value));

const toNumber = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const validateBaseFields = (
  data: Record<string, unknown>,
  errors: ValidationError[],
  field: string,
) => {
  if (field in data) {
    if (!isNonEmptyString(data[field])) {
      errors.push({ field, message: `${field} is required` });
    }
  }
};

export const validateCreateEvent = (body: unknown): void => {
  const errors: ValidationError[] = [];
  const data = (body ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(data.title)) {
    errors.push({ field: "title", message: "Title is required" });
  }
  if (!isNonEmptyString(data.description)) {
    errors.push({ field: "description", message: "Description is required" });
  }
  if (!isNonEmptyString(data.category)) {
    errors.push({ field: "category", message: "Category is required" });
  }
  if (!isValidDate(data.date)) {
    errors.push({ field: "date", message: "A valid date is required" });
  }
  if (!isNonEmptyString(data.location)) {
    errors.push({ field: "location", message: "Location is required" });
  }

  const totalSeats = toNumber(data.total_seats);
  if (totalSeats === null || !Number.isInteger(totalSeats) || totalSeats <= 0) {
    errors.push({
      field: "total_seats",
      message: "Total seats must be an integer greater than 0",
    });
  }

  const price = toNumber(data.price);
  if (price === null || price < 0) {
    errors.push({
      field: "price",
      message: "Price must be a number equal to or greater than 0",
    });
  }

  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
};

const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

export const validateUpdateEvent = (body: unknown): void => {
  const errors: ValidationError[] = [];
  const data = (body ?? {}) as Record<string, unknown>;

  const presentFields = UPDATABLE_FIELDS.filter((key) => key in data);

  if (presentFields.length === 0) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "At least one field is required to update" },
    ]);
  }

  validateBaseFields(data, errors, "title");
  validateBaseFields(data, errors, "description");
  validateBaseFields(data, errors, "category");
  validateBaseFields(data, errors, "location");

  if ("date" in data && !isValidDate(data.date)) {
    errors.push({ field: "date", message: "A valid date is required" });
  }

  if ("total_seats" in data) {
    const totalSeats = toNumber(data.total_seats);
    if (
      totalSeats === null ||
      !Number.isInteger(totalSeats) ||
      totalSeats <= 0
    ) {
      errors.push({
        field: "total_seats",
        message: "Total seats must be an integer greater than 0",
      });
    }
  }

  if ("price" in data) {
    const price = toNumber(data.price);
    if (price === null || price < 0) {
      errors.push({
        field: "price",
        message: "Price must be a number equal to or greater than 0",
      });
    }
  }

  if (errors.length) {
    throw new AppError(400, "Validation Error", errors);
  }
};