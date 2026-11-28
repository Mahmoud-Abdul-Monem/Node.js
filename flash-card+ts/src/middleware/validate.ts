import type { RequestHandler } from "express";
import { z, type ZodType } from "zod";

export function validateBody<T extends ZodType>(
    schema: T
): RequestHandler<Record<string, string>, unknown, z.infer<T>> {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            return next(result.error);
        }

        req.body = result.data;
        next();
    };
}