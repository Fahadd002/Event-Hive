import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import config from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { Role } from "../../types";

type SignupPayload = {
  name: string;
  email: string;
  password: string;
  role?: Role;
};

type LoginPayload = {
  email: string;
  password: string;
};

const SALT_ROUNDS = 10;

const registerUserIntoDB = async (payload: SignupPayload) => {
  const { name, email, password, role } = payload;

  const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [
    email,
  ]);

  if ((existing.rowCount ?? 0) > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashPassword, role ?? null],
  );

  return result.rows[0];
};

const loginUserIntoDB = async (payload: LoginPayload) => {
  const { email, password } = payload;

  const result = await pool.query(
    `SELECT id, name, email, password, role FROM users WHERE email = $1`,
    [email],
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const matchPassword = await bcrypt.compare(password, user.password);

  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  } as jwt.SignOptions);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  registerUserIntoDB,
  loginUserIntoDB,
};