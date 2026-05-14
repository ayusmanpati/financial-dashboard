import { ApiError } from "../utils/api-error.js";

const errorHandler = (err, req, res, next) => {
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const message = err?.message || "Internal server error.";
  const errors = err instanceof ApiError ? err.errors : [];

  if (!(err instanceof ApiError)) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

export { errorHandler };
