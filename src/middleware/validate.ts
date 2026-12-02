import type { NextFunction, Request, Response } from "express";

type BodyValidator = (body: unknown) => void;

const validateBody =
  (validator: BodyValidator) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      validator(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };

export default validateBody;