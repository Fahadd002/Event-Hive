import { AppError } from "./AppError";

export const parseId = (value: unknown): number => {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) {
    throw new AppError(400, "Invalid id");
  }
  return Number(value);
};