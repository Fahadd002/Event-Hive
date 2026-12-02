import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sencResponse";
import { parseId } from "../../utils/parseId";

const bookTickets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const result = await bookingService.createBookingIntoDB(req.body, userId);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user!.id;
    const result = await bookingService.getUserBookingsFromDB(userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = parseId(req.params.id);
    const userId = req.user!.id;
    const result = await bookingService.cancelBookingFromDB(id, userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  bookTickets,
  getUserBookings,
  cancelBooking,
};