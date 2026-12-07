import {
    registerUserService,
    loginUserService,
    refreshAuthTokensService,
    logoutUserService,
    formatUserResponse,
} from "./auth.service.js";
import { setAuthCookies, clearAuthCookies } from "../../../utils/token.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function handleAuthError(res, error, fallbackMessage) {
    if (error.code === 11000) {
        return res
            .status(409)
            .json({ message: "User already exists with this email" });
    }

    if (error.statusCode) {
        return res.status(error.statusCode).json({ message: error.message });
    }

    console.error(`${fallbackMessage}:`, error);
    return res.status(500).json({ message: fallbackMessage });
}

// POST /api/auth/register
export async function register(req, res) {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res
                .status(400)
                .json({ message: "Name, email, and password are required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res
                .status(400)
                .json({ message: "Please enter a valid email address" });
        }

        if (password.length < 6) {
            return res
                .status(400)
                .json({ message: "Password must be at least 6 characters" });
        }

        const { accessToken, refreshToken, user } = await registerUserService({
            name: name.trim(),
            email: normalizedEmail,
            password,
        });

        setAuthCookies(res, { accessToken, refreshToken });

        return res.status(201).json({
            message: "Registration successful",
            user,
        });
    } catch (error) {
        return handleAuthError(res, error, "Registration failed");
    }
}

// POST /api/auth/login
export async function login(req, res) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res
                .status(400)
                .json({ message: "Email and password are required" });
        }

        const { accessToken, refreshToken, user } = await loginUserService({
            email: email.trim().toLowerCase(),
            password,
        });

        setAuthCookies(res, { accessToken, refreshToken });

        return res.status(200).json({
            message: "Login successful",
            user,
        });
    } catch (error) {
        return handleAuthError(res, error, "Login failed");
    }
}

// POST /api/auth/refresh
export async function refresh(req, res) {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken;
        const { accessToken, refreshToken, user } =
            await refreshAuthTokensService(incomingRefreshToken);

        setAuthCookies(res, { accessToken, refreshToken });

        return res.status(200).json({
            message: "Token refreshed",
            user,
        });
    } catch (error) {
        clearAuthCookies(res);
        return handleAuthError(res, error, "Failed to refresh token");
    }
}

// POST /api/auth/logout
export async function logout(req, res) {
    await logoutUserService(req.cookies?.refreshToken);
    clearAuthCookies(res);
    return res.status(200).json({ message: "Logout successful" });
}

// GET /api/auth/me
export function getMe(req, res) {
    return res.status(200).json({
        user: formatUserResponse(req.user),
    });
}
