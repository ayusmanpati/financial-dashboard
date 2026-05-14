import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import env from "./config/env.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import {
  apiRateLimiter,
  authRateLimiter,
} from "./middlewares/rate-limit.middleware.js";
import authRouter from "./routes/auth.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";
import healthcheckRouter from "./routes/healthcheck.routes.js";
import recordRouter from "./routes/record.routes.js";
import userRouter from "./routes/user.routes.js";

const app = express();

app.use(
  cors({
    origin: env.corsOrigin.split(","),
    credentials: true,
  }),
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use("/api/v1", apiRateLimiter);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Finance Dashboard Backend is running.",
  });
});

app.use("/api/v1/healthcheck", healthcheckRouter);
app.use("/api/v1/auth", authRateLimiter, authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/records", recordRouter);
app.use("/api/v1/dashboard", dashboardRouter);

app.use(errorHandler);

export default app;
