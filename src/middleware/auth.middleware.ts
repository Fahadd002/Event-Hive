import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { AppError } from "../utils/AppError";
import type { Role } from "../types";

const extractToken = (header: string | undefined): string | null => {
  if (!header) return null;
  const value = header.trim();
  if (!value) return null;

  if (/^Bearer\s+/i.test(value)) {
    const token = value.replace(/^Bearer\s+/i, "").trim();
    return token || null;
  }

  return value;
};

const auth = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const token = extractToken(req.headers.authorization);

      if (!token) {
        throw new AppError(401, "Unauthorized access!!");
      }

      let decoded: JwtPayload;
      try {
        decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;
      } catch {
        throw new AppError(401, "Unauthorized access!!");
      }

      if (
        typeof decoded.id !== "number" ||
        (decoded.role !== "attendee" && decoded.role !== "organizer")
      ) {
        throw new AppError(401, "Unauthorized access!!");
      }

      if (roles.length && !roles.includes(decoded.role)) {
        throw new AppError(403, "Forbidden!!");
      }

      req.user = decoded as JwtPayload & { id: number; role: Role };
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;