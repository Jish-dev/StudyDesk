import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export const onError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof ZodError) {
    const first = err.issues[0];
    res
      .status(400)
      .json({
        error:
          "Check " + (first.path.join(".") || "data") + " — " + first.message,
      });
    return;
  }
  const status =
    err instanceof HttpError
      ? err.status
      : err.status === 413
        ? 413
        : err.type === "entity.parse.failed"
          ? 400
          : err.code === 11000
            ? 409
            : err.name === "ValidationError"
              ? 400
              : 500;
  const error =
    err instanceof HttpError
      ? err.message
      : status === 413
        ? "File is too large."
        : status === 409
          ? "Duplicate entry."
          : status === 400
            ? "Invalid request."
            : "Unable to complete your request.";
  if (status === 500) console.error("Request failed", err.name);
  res.status(status).json({ error });
};
