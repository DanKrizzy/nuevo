import multer from 'multer';
import { ValidationError, UniqueConstraintError } from 'sequelize';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong.';
  let errors = error.errors || null;

  if (error instanceof multer.MulterError) {
    statusCode = 422;
    message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'One of your files is too large.'
        : 'The upload could not be completed.';
  } else if (error instanceof UniqueConstraintError) {
    statusCode = 409;
    message = 'A record with these details already exists.';
  } else if (error instanceof ValidationError) {
    statusCode = 422;
    message = 'Some fields are invalid.';
    errors = Object.fromEntries(error.errors.map((item) => [item.path, item.message]));
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed request body.';
  }

  if (statusCode >= 500) {
    console.error('[error]', error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(env.nodeEnv === 'development' && statusCode >= 500 ? { stack: error.stack } : {}),
  });
};
