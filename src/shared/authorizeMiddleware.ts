import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "./authMiddleware";

export const authorizeUser = (allowedRoles: string[]) => (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!allowedRoles.includes(req.user?.roleName || "")) {
            return res
                .status(401)
                .json({ message: "Forbidden Access" });
        }
        next();
    } catch (error: any) {
        console.error("Error while authorizing user:", error);
        return res.status(403).json({ message: error.message });
    }
};