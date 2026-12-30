import { Request, Response, NextFunction } from "express";
import type { IHttpError } from "../types/api.types";

// 4 parameters = Express recognizes this as the error handler
const errorHandler = (err: IHttpError, req: Request, res: Response, next: NextFunction): void => {
  console.error("Error:", err.message);

  res.status(err.status || 400).json({
    success: false,
    message: err.message || "Something went wrong",
  });
};

export default errorHandler;