import { AppError } from '../utils/errors.js';

export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  if (err.code === 'P2002') {
    err.statusCode = 409;
    err.message = 'Duplicate field value';
  }
  if (err.code === 'P2025') {
    err.statusCode = 404;
    err.message = 'Record not found';
  }
  if (err.code === 'P2034') {
    err.statusCode = 409;
    err.message = 'Transaction conflict, please retry';
  }

  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};