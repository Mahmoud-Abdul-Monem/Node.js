import jwt, { type JwtPayload } from "jsonwebtoken";
import type { RequestHandler } from "express";
import { safeEnv } from "../lib/env.ts";
import { Unauthenticated } from "../lib/errors.ts";

export const checkAuth: RequestHandler = (req, _res, next) => {
    const token = req.cookies?.flashcards_token;

    if (!token) {
        return next(new Unauthenticated("Authentication required"));
    }

    try {
        const decoded = jwt.verify(token, safeEnv.JWT_SECRET) as JwtPayload;
        req.user = { userId: Number(decoded.userId) };
        next();
    } catch {
        next(new Unauthenticated("Invalid or expired token"));
    }
};