import crypto from "crypto";
import jwt from "jsonwebtoken";

const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || "7d";

const ACCESS_COOKIE_NAME = "accessToken";
const REFRESH_COOKIE_NAME = "refreshToken";
const ACCESS_COOKIE_MAX_AGE_MS = 15 * 60 * 1000;
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function getAccessSecret() {
    const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET environment variable is not configured");
    }
    return secret;
}

function getRefreshSecret() {
    const secret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET environment variable is not configured");
    }
    return secret;
}

export function generateAccessToken(user) {
    return jwt.sign(
        { id: user._id, role: user.role, tokenType: "access" },
        getAccessSecret(),
        { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
    );
}

export function generateRefreshToken(user) {
    return jwt.sign(
        { id: user._id, role: user.role, tokenType: "refresh" },
        getRefreshSecret(),
        { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    );
}

export function generateTokens(user) {
    return {
        accessToken: generateAccessToken(user),
        refreshToken: generateRefreshToken(user),
    };
}

export function verifyAccessToken(token) {
    const decoded = jwt.verify(token, getAccessSecret());
    if (decoded.tokenType !== "access") {
        const err = new Error("Invalid access token type");
        err.name = "JsonWebTokenError";
        throw err;
    }
    return decoded;
}

export function verifyRefreshToken(token) {
    const decoded = jwt.verify(token, getRefreshSecret());
    if (decoded.tokenType !== "refresh") {
        const err = new Error("Invalid refresh token type");
        err.name = "JsonWebTokenError";
        throw err;
    }
    return decoded;
}

export function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

function getBaseCookieOptions() {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/",
    };
}

export function setAuthCookies(res, { accessToken, refreshToken }) {
    const baseOptions = getBaseCookieOptions();

    res.cookie(ACCESS_COOKIE_NAME, accessToken, {
        ...baseOptions,
        maxAge: ACCESS_COOKIE_MAX_AGE_MS,
    });

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        ...baseOptions,
        maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    });
}

export function clearAuthCookies(res) {
    const baseOptions = getBaseCookieOptions();
    res.clearCookie(ACCESS_COOKIE_NAME, baseOptions);
    res.clearCookie(REFRESH_COOKIE_NAME, baseOptions);
    res.clearCookie("token", baseOptions);
}
