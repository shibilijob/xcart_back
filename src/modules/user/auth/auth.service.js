import bcrypt from "bcryptjs";
import User from "../../../models/User.js";
import {
    generateTokens,
    hashToken,
    verifyRefreshToken,
} from "../../../utils/token.js";

export function formatUserResponse(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
    };
}

function createAuthError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function issueAndPersistTokens(user) {
    const tokens = generateTokens(user);
    user.refreshToken = hashToken(tokens.refreshToken);
    await user.save();
    return tokens;
}

// 1. Register Service
export async function registerUserService({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
        throw createAuthError("User already exists with this email", 409);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "user",
    });

    const tokens = await issueAndPersistTokens(newUser);

    return {
        ...tokens,
        user: formatUserResponse(newUser),
    };
}

// 2. Login Service
export async function loginUserService({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
        throw createAuthError("Invalid email or password", 401);
    }

    if (user.status === "blocked") {
        throw createAuthError(
            "Your account has been blocked. Contact admin.",
            403
        );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw createAuthError("Invalid email or password", 401);
    }

    const tokens = await issueAndPersistTokens(user);

    return {
        ...tokens,
        user: formatUserResponse(user),
    };
}

// 3. Refresh Token Service (rotates refresh token & issues new access token)
export async function refreshAuthTokensService(refreshToken) {
    if (!refreshToken) {
        throw createAuthError("Refresh token missing", 401);
    }

    let decoded;
    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch {
        throw createAuthError("Invalid or expired refresh token", 401);
    }

    const user = await User.findById(decoded.id).select("+refreshToken");
    if (!user || !user.refreshToken) {
        throw createAuthError("Invalid refresh session", 401);
    }

    if (user.status === "blocked") {
        throw createAuthError(
            "Your account has been blocked. Contact admin.",
            403
        );
    }

    if (user.refreshToken !== hashToken(refreshToken)) {
        // Clear stored token on mismatch to guard against token reuse
        user.refreshToken = null;
        await user.save();
        throw createAuthError("Refresh token revoked", 401);
    }

    const tokens = await issueAndPersistTokens(user);

    return {
        ...tokens,
        user: formatUserResponse(user),
    };
}

// 4. Logout Service (revokes stored refresh token)
export async function logoutUserService(refreshToken) {
    if (!refreshToken) return;

    try {
        const decoded = verifyRefreshToken(refreshToken);
        await User.findByIdAndUpdate(decoded.id, {
            $set: { refreshToken: null },
        });
    } catch {
        // Ignore invalid/expired token during logout; cookies are still cleared
    }
}
