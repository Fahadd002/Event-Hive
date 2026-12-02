export type ValidationError = {
  field: string;
  message: string;
};

export class AppError extends Error {
  statusCode: number;
  errors: ValidationError[] | undefined;
  isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    errors?: ValidationError[],
    isOperational = true,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;

    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace?.(this, this.constructor);
  }
}