import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./configs/db";
import authRoutes from "./routes/auth.route";
import imageRoutes from "./routes/image.route";
import commentRoutes from "./routes/comment.route";
import errorHandler from "./middlewares/error.middleware";
import type { IApiResponse } from "./types/api.types";

dotenv.config();                            // load the .env values into process.env

const app = express();

// values from .env are always "string | undefined", so PORT is string | number here (5001 = fallback)
const PORT = process.env.PORT || 5001;

// ─────────────────────────────────────────────────────
// MIDDLEWARES (run on every request, from top to bottom)
// ─────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.FRONTEND_URL,       // allow only our frontend to call the backend
    credentials: true,                      // allow cookies to be sent with requests
  })
);
app.use(express.json());                    // read JSON from the request body (fills req.body)
app.use(cookieParser());                    // read cookies from the request (fills req.cookies)

// serve the uploaded picture files, example: http://localhost:5001/uploads/123.png
app.use("/uploads", express.static("uploads"));

// ─────────────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/comments", commentRoutes);

// health check: open http://localhost:5001/ to see if the server is alive
app.get("/", (req: Request, res: Response<IApiResponse>) => {
  res.json({ success: true, message: "API is running...." });
});

// the error handler must come LAST, so it can catch errors from everything above
app.use(errorHandler);

// ─────────────────────────────────────────────────────
// START
// ─────────────────────────────────────────────────────
connectDB();                                // connect to MongoDB (stops the server if it fails)

app.listen(PORT, () => {
  console.log(`Server is running on the port ${PORT}`);
});
