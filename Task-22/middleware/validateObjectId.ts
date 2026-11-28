import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

export function validateObjectId(paramName: string = "id") {
    return (req: Request, res: Response, next: NextFunction) => {
        const id = req.params[paramName];
        const singleId = Array.isArray(id) ? id[0] : id;

        if (!singleId || !mongoose.Types.ObjectId.isValid(singleId)) {
            return res.status(400).json({ error: `Invalid ${paramName} format` });
        }

        next();
    };
}
