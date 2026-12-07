import User from "../models/User.js";
import { verifyAccessToken } from "../utils/token.js";

/**
 * Verifies the access JWT from the HTTP-only cookie (or Bearer header fallback)
 * and attaches the authenticated user to req.user.
 */
export async function protect(req, res, next) {
    try {
        const bearerHeader = req.headers.authorization;
        const bearerToken = bearerHeader?.startsWith("Bearer ")
            ? bearerHeader.split(" ")[1]
            : null;

        const token = req.cookies?.accessToken || req.cookies?.token || bearerToken;
        if (!token) {
            return res
                .status(401)
                .json({ message: "Not authorized, access token missing" });
        }

        const decoded = verifyAccessToken(token);
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res
                .status(401)
                .json({ message: "Not authorized, user not found" });
        }

        if (user.status === "blocked") {
            return res
                .status(403)
                .json({ message: "Your account has been blocked. Contact admin." });
        }

        req.user = user;
        return next();
    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res
                .status(401)
                .json({ message: "Not authorized, invalid or expired token" });
        }

        console.error("Auth middleware error:", error);
        return res.status(500).json({ message: "Authentication failed" });
    }
}

export function adminOnly(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res
            .status(403)
            .json({ message: "Access denied. Admin privileges required." });
    }
    return next();
}
