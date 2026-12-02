import type { Request, Response, NextFunction } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sencResponse";
import { parseId } from "../../utils/parseId";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizerId = req.user!.id;
    const result = await eventService.createEventIntoDB(req.body, organizerId);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search = req.query.search;
    const result = await eventService.getAllEventsFromDB(
      typeof search === "string" ? search : undefined,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = parseId(req.params.id);
    const result = await eventService.getSingleEventFromDB(id);

    if (!result) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
      return;
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const organizerId = req.user!.id;
    const result = await eventService.updateEventFromDB(
      id,
      req.body,
      organizerId,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseId(req.params.id);
    const organizerId = req.user!.id;
    await eventService.deleteEventFromDB(id, organizerId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};