import { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.log(err);
  return res
    .status(err.status || err.statusCode || 500)
    .json({ message: err.message });
};
