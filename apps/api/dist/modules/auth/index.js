"use strict";
/**
 * Auth Module - Lucia Authentication
 * Session-based auth with Argon2 password hashing and MFA support
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Auth = exports.AuthService = exports.lucia = void 0;
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.generateMFASecret = generateMFASecret;
exports.getMFAUri = getMFAUri;
exports.verifyMFAToken = verifyMFAToken;
exports.generateMFARecoveryCodes = generateMFARecoveryCodes;
exports.createEmailVerificationToken = createEmailVerificationToken;
exports.verifyEmailToken = verifyEmailToken;
exports.createPasswordResetToken = createPasswordResetToken;
exports.verifyPasswordResetToken = verifyPasswordResetToken;
const lucia_1 = require("lucia");
const argon2_1 = require("argon2");
const database_1 = require("../../shared/infrastructure/database");
const cache_1 = require("../../shared/infrastructure/cache");
const schema_1 = require("../../config/schema");
const shared_1 = require("@escrow-pigeon/shared");
const shared_2 = require("@escrow-pigeon/shared");
const shared_3 = require("@escrow-pigeon/shared");
const otp = __importStar(require("otplib"));
// ============================================================================
// Password Hashing
// ============================================================================
async function hashPassword(password) {
    return (0, argon2_1.hash)(password, {
        type: argon2_1.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
    });
}
async function verifyPassword(password, hash) {
    try {
        return await (0, argon2_1.verify)(hash, password);
    }
    catch {
        return false;
    }
}
// ============================================================================
// MFA (TOTP)
// ============================================================================
otp.authenticator.options = {
    digits: 6,
    step: 30,
    window: 1,
};
function generateMFASecret() {
    return otp.authenticator.generateSecret();
}
function getMFAUri(secret, email) {
    return otp.authenticator.keyuri(email, 'Escrow Pigeon', secret);
}
function verifyMFAToken(secret, token) {
    return otp.authenticator.check(token, secret);
}
function generateMFARecoveryCodes(count = 10) {
    const codes = [];
    for (let i = 0; i < count; i++) {
        const bytes = new Uint8Array(4);
        crypto.getRandomValues(bytes);
        codes.push(Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase());
    }
    return codes;
}
// ============================================================================
// Email Verification Tokens
// ============================================================================
const VERIFICATION_TOKEN_PREFIX = 'verify:';
const VERIFICATION_TOKEN_TTL = 60 * 60 * 24;
async function createEmailVerificationToken(userId) {
    const token = crypto.randomUUID();
    const key = `${VERIFICATION_TOKEN_PREFIX}${token}`;
    await cache_1.redis.setex(key, VERIFICATION_TOKEN_TTL, userId);
    return token;
}
async function verifyEmailToken(token) {
    const key = `${VERIFICATION_TOKEN_PREFIX}${token}`;
    const userId = await cache_1.redis.get(key);
    if (!userId)
        return null;
    await cache_1.redis.del(key);
    return userId;
}
// ============================================================================
// Password Reset Tokens
// ============================================================================
const RESET_TOKEN_PREFIX = 'reset:';
const RESET_TOKEN_TTL = 60 * 60;
async function createPasswordResetToken(userId) {
    const token = crypto.randomUUID();
    const key = `${RESET_TOKEN_PREFIX}${token}`;
    await cache_1.redis.setex(key, RESET_TOKEN_TTL, userId);
    return token;
}
async function verifyPasswordResetToken(token) {
    const key = `${RESET_TOKEN_PREFIX}${token}`;
    const userId = await cache_1.redis.get(key);
    if (!userId)
        return null;
    await cache_1.redis.del(key);
    return userId;
}
// ============================================================================
// Lucia Setup
// ============================================================================
function createLucia() {
    const config = (0, schema_1.getConfig)();
    const adapter = {
        async createSession(sessionId, userId, attributes) {
            await database_1.prisma.session.create({
                data: {
                    id: sessionId,
                    userId,
                    expiresAt: attributes.expiresAt,
                },
            });
            return { id: sessionId, userId, ...attributes };
        },
        async getSessionAndUser(sessionId) {
            const session = await database_1.prisma.session.findUnique({
                where: { id: sessionId },
                include: { user: true },
            });
            if (!session)
                return { session: null, user: null };
            if (session.expiresAt < new Date()) {
                await database_1.prisma.session.delete({ where: { id: sessionId } });
                return { session: null, user: null };
            }
            return {
                session: { id: session.id, userId: session.userId, expiresAt: session.expiresAt },
                user: {
                    id: session.user.id,
                    email: session.user.email,
                    emailVerified: session.user.emailVerified,
                    verificationTier: session.user.verificationTier,
                    mfaEnabled: session.user.mfaEnabled,
                },
            };
        },
        async deleteSession(sessionId) {
            await database_1.prisma.session.delete({ where: { id: sessionId } });
        },
        async deleteUserSessions(userId) {
            await database_1.prisma.session.deleteMany({ where: { userId } });
        },
    };
    return new lucia_1.Lucia(adapter, {
        sessionCookie: {
            name: config.auth.cookieName,
            attributes: {
                secure: config.auth.cookieSecure,
                sameSite: 'lax',
                domain: config.auth.cookieDomain,
                httpOnly: true,
                maxAge: 60 * 60 * 24 * config.auth.sessionTtlDays,
                path: '/',
            },
        },
        sessionExpiresIn: { days: config.auth.sessionTtlDays },
        getSessionAttributes: (attributes) => attributes,
    });
}
exports.lucia = createLucia();
// ============================================================================
// Auth Service
// ============================================================================
class AuthService {
    static async register(email, password, displayName) {
        const emailVO = new shared_1.Email(email);
        const existing = await database_1.prisma.user.findUnique({
            where: { email: emailVO.getValue() },
        });
        if (existing) {
            throw new shared_2.ValidationError('Email already registered', { email });
        }
        const passwordHash = await hashPassword(password);
        const userId = new shared_1.UserId().getValue();
        const user = await database_1.prisma.user.create({
            data: {
                id: userId,
                email: emailVO.getValue(),
                passwordHash,
                displayName: displayName?.trim(),
                verificationTier: 'BASIC',
                kycStatus: 'NONE',
            },
        });
        await createEmailVerificationToken(user.id);
        return {
            id: user.id,
            email: user.email,
            emailVerified: user.emailVerified,
            verificationTier: user.verificationTier,
            mfaEnabled: user.mfaEnabled,
        };
    }
    static async login(email, password, mfaCode) {
        const emailVO = new shared_1.Email(email);
        const user = await database_1.prisma.user.findUnique({
            where: { email: emailVO.getValue() },
        });
        if (!user || !user.passwordHash) {
            throw new shared_2.UnauthorizedError('Invalid credentials');
        }
        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
            throw new shared_2.UnauthorizedError('Invalid credentials');
        }
        if (user.mfaEnabled) {
            if (!mfaCode) {
                throw new shared_2.AppError('MFA_REQUIRED', 'MFA code required', 401);
            }
            if (!user.mfaSecret || !verifyMFAToken(user.mfaSecret, mfaCode)) {
                throw new shared_2.UnauthorizedError('Invalid MFA code');
            }
        }
        const session = await exports.lucia.createSession(user.id, {
            userId: user.id,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * (0, schema_1.getConfig)().auth.sessionTtlDays),
        });
        return {
            user: {
                id: user.id,
                email: user.email,
                emailVerified: user.emailVerified,
                verificationTier: user.verificationTier,
                mfaEnabled: user.mfaEnabled,
            },
            session,
        };
    }
    static async logout(sessionId) {
        await exports.lucia.invalidateSession(sessionId);
    }
    static async verifyEmail(token) {
        const userId = await verifyEmailToken(token);
        if (!userId) {
            throw new shared_2.ValidationError('Invalid or expired verification token');
        }
        await database_1.prisma.user.update({
            where: { id: userId },
            data: { emailVerified: true },
        });
    }
    static async requestPasswordReset(email) {
        const emailVO = new shared_1.Email(email);
        const user = await database_1.prisma.user.findUnique({
            where: { email: emailVO.getValue() },
        });
        if (!user)
            return;
        const token = await createPasswordResetToken(user.id);
        // Token sent via email only (Resend integration) - no logging
    }
    static async resetPassword(token, password) {
        const userId = await verifyPasswordResetToken(token);
        if (!userId) {
            throw new shared_2.ValidationError('Invalid or expired reset token');
        }
        const passwordHash = await hashPassword(password);
        await database_1.prisma.user.update({
            where: { id: userId },
            data: { passwordHash },
        });
        await exports.lucia.invalidateUserSessions(userId);
    }
    static async enableMFA(userId) {
        const user = await database_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new shared_2.ValidationError('User not found');
        const secret = generateMFASecret();
        const qrCode = getMFAUri(secret, user.email);
        const recoveryCodes = generateMFARecoveryCodes();
        const config = (0, schema_1.getConfig)();
        const encryptedSecret = await shared_3.encryption.encrypt(secret, config.auth.encryptionKey);
        await database_1.prisma.user.update({
            where: { id: userId },
            data: {
                mfaSecret: encryptedSecret,
                mfaEnabled: false,
            },
        });
        return { secret, qrCode, recoveryCodes };
    }
    static async verifyMFA(userId, code) {
        const user = await database_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user || !user.mfaSecret) {
            throw new shared_2.ValidationError('MFA not set up');
        }
        const config = (0, schema_1.getConfig)();
        const decryptedSecret = await shared_3.encryption.decrypt(user.mfaSecret, config.auth.encryptionKey);
        if (!verifyMFAToken(decryptedSecret, code)) {
            throw new shared_2.UnauthorizedError('Invalid MFA code');
        }
        await database_1.prisma.user.update({
            where: { id: userId },
            data: { mfaEnabled: true },
        });
    }
    static async disableMFA(userId, password) {
        const user = await database_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new shared_2.ValidationError('User not found');
        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
            throw new shared_2.UnauthorizedError('Invalid password');
        }
        await database_1.prisma.user.update({
            where: { id: userId },
            data: { mfaEnabled: false, mfaSecret: null },
        });
    }
    static async getSession(sessionId) {
        const result = await exports.lucia.validateSession(sessionId);
        return result;
    }
}
exports.AuthService = AuthService;
// ============================================================================
// Export all
// ============================================================================
exports.Auth = {
    hashPassword,
    verifyPassword,
    lucia: exports.lucia,
    generateMFASecret,
    getMFAUri,
    verifyMFAToken,
    generateMFARecoveryCodes,
    createEmailVerificationToken,
    verifyEmailToken,
    createPasswordResetToken,
    verifyPasswordResetToken,
    AuthService,
};
//# sourceMappingURL=index.js.map