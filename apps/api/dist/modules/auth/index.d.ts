/**
 * Auth Module - Lucia Authentication
 * Session-based auth with Argon2 password hashing and MFA support
 */
import { Lucia } from 'lucia';
export interface AuthUser {
    id: string;
    email: string;
    emailVerified: boolean;
    verificationTier: string;
    mfaEnabled: boolean;
}
export interface SessionData {
    userId: string;
    createdAt: Date;
    expiresAt: Date;
}
export declare function hashPassword(password: string): Promise<string>;
export declare function verifyPassword(password: string, hash: string): Promise<boolean>;
export declare function generateMFASecret(): string;
export declare function getMFAUri(secret: string, email: string): string;
export declare function verifyMFAToken(secret: string, token: string): boolean;
export declare function generateMFARecoveryCodes(count?: number): string[];
export declare function createEmailVerificationToken(userId: string): Promise<string>;
export declare function verifyEmailToken(token: string): Promise<string | null>;
export declare function createPasswordResetToken(userId: string): Promise<string>;
export declare function verifyPasswordResetToken(token: string): Promise<string | null>;
export declare const lucia: Lucia<Record<never, never>, Record<never, never>>;
export declare class AuthService {
    static register(email: string, password: string, displayName?: string): Promise<AuthUser>;
    static login(email: string, password: string, mfaCode?: string): Promise<{
        user: AuthUser;
        session: any;
    }>;
    static logout(sessionId: string): Promise<void>;
    static verifyEmail(token: string): Promise<void>;
    static requestPasswordReset(email: string): Promise<void>;
    static resetPassword(token: string, password: string): Promise<void>;
    static enableMFA(userId: string): Promise<{
        secret: string;
        qrCode: string;
        recoveryCodes: string[];
    }>;
    static verifyMFA(userId: string, code: string): Promise<void>;
    static disableMFA(userId: string, password: string): Promise<void>;
    static getSession(sessionId: string): Promise<{
        user: import("lucia", { with: { "resolution-mode": "import" } }).User;
        session: import("lucia", { with: { "resolution-mode": "import" } }).Session;
    } | {
        user: null;
        session: null;
    }>;
}
export declare const Auth: {
    readonly hashPassword: typeof hashPassword;
    readonly verifyPassword: typeof verifyPassword;
    readonly lucia: Lucia<Record<never, never>, Record<never, never>>;
    readonly generateMFASecret: typeof generateMFASecret;
    readonly getMFAUri: typeof getMFAUri;
    readonly verifyMFAToken: typeof verifyMFAToken;
    readonly generateMFARecoveryCodes: typeof generateMFARecoveryCodes;
    readonly createEmailVerificationToken: typeof createEmailVerificationToken;
    readonly verifyEmailToken: typeof verifyEmailToken;
    readonly createPasswordResetToken: typeof createPasswordResetToken;
    readonly verifyPasswordResetToken: typeof verifyPasswordResetToken;
    readonly AuthService: typeof AuthService;
};
//# sourceMappingURL=index.d.ts.map