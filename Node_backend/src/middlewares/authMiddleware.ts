import { sessionStore } from "../session/sessionStore.js";
import { AppDataSource } from "../config/data-source.js";
import { User } from "../entities/User.js";
import type { NextFunction, Response } from "express";

export const authMiddleware = async (req: any, res: Response, next: NextFunction) => {
    const sessionId = req.cookies.sessionId;

    if (!sessionId || !sessionStore.has(sessionId)) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const session = sessionStore.get(sessionId);
    const user = await AppDataSource.getRepository(User).findOne({ where: { id: session!.userId } });

    if (!user || user.isLocked) {
        sessionStore.delete(sessionId);
        res.clearCookie("sessionId");
        return res.status(403).json({ message: "Account locked" });
    }

    req.user = session; 
    next();
};