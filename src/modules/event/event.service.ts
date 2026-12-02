import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

type CreateEventPayload = {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number | string;
};

type UpdateEventPayload = Partial<CreateEventPayload>;

const createEventIntoDB = async (
  payload: CreateEventPayload,
  organizerId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  if (search && search.trim() !== "") {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  const event = result.rows[0];

  if (!event) {
    return null;
  }

  const organizerResult = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.organizer_id],
  );

  return {
    ...event,
    organizer: organizerResult.rows[0] ?? null,
  };
};

const updateEventFromDB = async (
  id: number,
  payload: UpdateEventPayload,
  organizerId: number,
) => {
  const existing = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  const event = existing.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not allowed to update this event");
  }

  const allowedFields: (keyof CreateEventPayload)[] = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const setClauses: string[] = [];
  const values: unknown[] = [];
  let index = 1;

  const data = payload as Record<string, unknown>;

  for (const field of allowedFields) {
    if (field in data) {
      let value = data[field];
      if (field === "total_seats" || field === "price") {
        value = Number(value);
      }
      setClauses.push(`${field} = $${index}`);
      values.push(value);
      index += 1;
    }
  }

  if ("total_seats" in data) {
    const newTotal = Number(data.total_seats);

    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );
    const sold = soldResult.rows[0]?.sold ?? 0;
    const newAvailable = newTotal - sold;

    if (newAvailable < 0) {
      throw new AppError(
        400,
        "Total seats cannot be lower than the tickets already sold",
      );
    }

    setClauses.push(`available_seats = $${index}`);
    values.push(newAvailable);
    index += 1;
  }

  setClauses.push(`updated_at = NOW()`);
  values.push(id);

  const result = await pool.query(
    `UPDATE events SET ${setClauses.join(", ")} WHERE id = $${index} RETURNING *`,
    values,
  );

  return result.rows[0];
};

const deleteEventFromDB = async (id: number, organizerId: number) => {
  const existing = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  const event = existing.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not allowed to delete this event");
  }

  const confirmedResult = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id],
  );

  if ((confirmedResult.rows[0]?.count ?? 0) > 0) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings",
    );
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);

  return null;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};