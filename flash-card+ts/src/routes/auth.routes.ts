import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { db } from "../db/index.ts";
import { usersTable } from "../db/schema.ts";
import { ConflictError, Unauthenticated } from "../lib/errors.ts";
import { safeEnv } from "../lib/env.ts";
import { validateBody } from "../middleware/validate.ts";
import { loginSchema, registerSchema } from "../validation-schemas/auth.ts";
import { checkAuth } from "../middleware/checkAuth.ts";

export const authRouter = Router();
const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;

authRouter.post("/register", validateBody(registerSchema), async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const [existingUser] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.email, email));

        if (existingUser) {
            throw new ConflictError("Email is already registered");
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [createdUser] = await db
            .insert(usersTable)
            .values({
                email,
                password_hash: passwordHash,
            })
            .returning();

        if (!createdUser) {
            throw new Error("Failed to create user");
        }

        const token = jwt.sign({ userId: createdUser.id }, safeEnv.JWT_SECRET, {
            expiresIn: "7d",
        });

        res.cookie("flashcards_token", token, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: SEVEN_DAYS_IN_MS,
            secure: safeEnv.NODE_ENV === "production",
        });

        res.status(201).json({
            user: {
                id: createdUser.id,
                email: createdUser.email,
                createdAt: createdUser.created_at,
            },
        });
    } catch (err) {
        next(err);
    }
});

authRouter.post("/login", validateBody(loginSchema), async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const [existingUser] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.email, email));

        if (!existingUser) {
            throw new Unauthenticated("Invalid email or password");
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password_hash);
        if (!isPasswordValid) {
            throw new Unauthenticated("Invalid email or password");
        }

        const token = jwt.sign({ userId: existingUser.id }, safeEnv.JWT_SECRET, {
            expiresIn: "7d",
        });

        res.cookie("flashcards_token", token, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: SEVEN_DAYS_IN_MS,
            secure: safeEnv.NODE_ENV === "production",
        });

        res.status(200).json({
            user: {
                id: existingUser.id,
                email: existingUser.email,
                createdAt: existingUser.created_at,
            },
        });
    } catch (err) {
        next(err);
    }
});

authRouter.post("/logout", (_req, res) => {
    res.clearCookie("flashcards_token", {
        httpOnly: true,
        sameSite: "lax",
        secure: safeEnv.NODE_ENV === "production",
    });

    res.status(200).json({ ok: true });
});

authRouter.get("/me", checkAuth, async (req, res, next) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            throw new Unauthenticated("Authentication required");
        }

        const [existingUser] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.id, userId));

        if (!existingUser) {
            throw new Unauthenticated("Authentication required");
        }

        res.status(200).json({
            user: {
                id: existingUser.id,
                email: existingUser.email,
                createdAt: existingUser.created_at,
            },
        });
    } catch (err) {
        next(err);
    }
});