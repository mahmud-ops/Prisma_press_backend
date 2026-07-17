import type { NextFunction, Request, Response } from "express";
import HttpStatus from "http-status";
import { Prisma } from "../../generated/prisma/client";
// import { Prisma } from "../../generated/prisma/browser";
// (Be careful here, don't import from browser)
// import from client

export const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR;
  let errorMessage: string = error.message;

  if (error instanceof Prisma.PrismaClientValidationError) {
    statusCode = HttpStatus.BAD_REQUEST;
    errorMessage = "You have provided incorrect field type or missing fields.";
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      statusCode = HttpStatus.BAD_REQUEST;
      errorMessage = "Duplicate key error.";
    } else if (error.code === "P2003") {
      statusCode = HttpStatus.BAD_REQUEST;
      errorMessage = "Foreign key constraint failed";
    } else if (error.code === "P2025") {
      statusCode = HttpStatus.BAD_REQUEST;
      errorMessage =
        "An operation failed because it depends on one or more records that were required but not found";
    }
  } else if (error instanceof Prisma.PrismaClientInitializationError) {
    if (error.errorCode === "P1000") {
      statusCode = HttpStatus.UNAUTHORIZED;
      errorMessage =
        "Authentication failed against database server, please make sure to provide valid database credentials";
    } else if (error.errorCode === "P1001") {
      statusCode = HttpStatus.BAD_REQUEST;
      errorMessage =
        "Can't reach database server, Please make sure your database server is running.";
    }
  } else if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    errorMessage = "Error occured during query execution.";
  }

  res.status(statusCode).json({
    success: false,
    statusCode: statusCode,
    message: errorMessage,
    error: error.stack,
  });
};
