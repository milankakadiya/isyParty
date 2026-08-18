import { user } from "@src/models/user"; // Use PascalCase for models
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
    user?: user; // Use the correct type for the user object
}

interface DecodedToken {
    id: number;
}

const excludedUrls = [
    "/api/loginUser",
];

export const authenticateUser = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        console.log("originalUrl", req.originalUrl);

        // Skip authentication for excluded URLs
        if (
            excludedUrls.includes(req.originalUrl) ||
            req.originalUrl.startsWith("/api/verifyEmail") ||
            req.originalUrl === "/api/stripeWebHook"
        ) {
            next();
            return;
        }

        // Extract token from Authorization header
        if (!req.header("Authorization")?.startsWith("Bearer ")) {
            return res
                .status(401)
                .json({ message: "Unauthorized" });
        }
        const token = req.header("Authorization")?.replace("Bearer ", "");
        console.log("Token:", token); // Check the token value

        if (!token) {
            return res
                .status(401)
                .json({ message: "Unauthorized" });
        }

        // Verify the token and decode it
        const decoded = jwt.verify(
            token,
            process.env.SECRET_KEY as string
        ) as JwtPayload;

        // Find user based on decoded token
        const userInfo = await user.findOne({ where: { id: decoded.id } });

        if (!userInfo) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Attach user to request object
        req.user = userInfo;
        next();
    } catch (error: any) {
        // Log the error for debugging purposes
        console.error("Error in authentication middleware:", error);
        return res.status(401).json({ message: error.message });
    }
};
