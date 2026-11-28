import type { ErrorRequestHandler } from "express";
import multer from "multer";
import z, { ZodError } from "zod";
import { AppError } from "../lib/errors.ts";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            res.status(400).json({ error: "Image file exceeds 5MB limit" });
            return;
        }
        res.status(400).json({ error: err.message });
        return;
    }

    if (err instanceof ZodError) {
        res.status(422).json({
            error: "Invalid request body",
            details: z.treeifyError(err),
        });
        return;
    }

    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            error: err.message,
            ...(err.details !== undefined ? { details: err.details } : {}),
        });
        return;
    }

    console.error(err);
    res.status(500).json({ error: "Internal server error" });
};