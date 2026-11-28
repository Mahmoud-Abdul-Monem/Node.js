import { Request, Response, NextFunction } from 'express';

export async function checkAuth(req: Request, res: Response, next: NextFunction) {
    try {
        const sessionReq = req as any;
        if (!sessionReq.session || !sessionReq.session.user) {
            return res.status(401).json({ error: "Unauthorized: Please log in first" });
        }

        req.user = sessionReq.session.user;

        return next();
    } catch (err: any) {
        console.error("Auth error:", err);
        return res.status(401).json({ error: "Invalid session" });
    }
}
