import  CustomError  from "../utils/CustomError.js";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { CastError } from "mongoose";
import { MongoServerError } from "mongodb";
import "dotenv/config";

const handleCastErrorDB = (err: CastError): CustomError => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new CustomError(message, 400);
};

const handleDuplicateFieldsDb = (err: MongoServerError): CustomError => {
  const value = err.keyValue ? JSON.stringify(err.keyValue) : "unknown";
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new CustomError(message, 400);
};

const handleJWTError = (): void => {
  new CustomError("Invalid Token. Please login again", 401)
}

const handleExpiredJWTError = (): void => {
  new CustomError("Your token has expired. please login again", 401)
}

const sendErrorDev = (err: CustomError, req: Request, res: Response) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    err: err,
    stack: err.stack,
  });
};

const sendErrorProd = (err: CustomError, req: Request, res: Response) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  console.error(err);
  return res.status(500).json({
    status: "error",
    message: "something went wrong",
  });
};

export default (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";
  if (
    process.env.NODE_ENV === "development" ||
    process.env.NODE_ENV === "test"
  ) {
   sendErrorDev(err, req, res);
  } else if (process.env.NODE_ENV === "production") {
    let error: any = Object.create(err);
    if (error.name === "CastError") error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDb(error);
    if(error.name === "JsonWebTokenError") error = handleJWTError()
    if(error.name === "TokenExpiredError") error = handleExpiredJWTError()
    sendErrorProd(error, req, res);
  }
};
