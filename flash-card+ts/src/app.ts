import path from "node:path";
import express, { type Express } from "express";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.routes.ts";
import { collectionRoute } from "./routes/collections.routes.ts";
import { flashcardRoute } from "./routes/flashcards.routes.ts";
import { errorHandler } from "./middleware/errorHandler.ts";

export function createApp(): Express {
  const app = express();

  app.use(cookieParser());
  app.use(express.json());

  app.use((req, _res, next) => {
    console.log(new Date().toLocaleString(), req.method, req.url);
    next();
  });

  app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));
  app.use(express.static(path.resolve(process.cwd(), "public")));

  app.use("/api/auth", authRouter);
  app.use("/api/collections", collectionRoute);
  app.use("/api/collections", flashcardRoute);

  app.use(errorHandler);

  return app;
}