/**
 * tRPC Context
 * Request context with user, session, and request ID
 */
import { prisma } from '../../shared/infrastructure/database';
import { getConfig } from '../../config/schema';
export interface TRPCContext {
    user: {
        id: string;
        email: string;
        emailVerified: boolean;
        verificationTier: string;
        mfaEnabled: boolean;
    } | null;
    session: {
        id: string;
        userId: string;
        expiresAt: Date;
    } | null;
    reqId: string;
    config: ReturnType<typeof getConfig>;
    prisma: typeof prisma;
}
export declare function createContext(opts: {
    headers: Headers;
    reqId: string;
}): Promise<TRPCContext>;
export declare function requireAuth(ctx: TRPCContext): NonNullable<TRPCContext['user']>;
export declare function requireSession(ctx: TRPCContext): NonNullable<TRPCContext['session']>;
export declare function requireRole(ctx: TRPCContext, roles: string[]): void;
export declare const Context: {
    readonly createContext: typeof createContext;
    readonly requireAuth: typeof requireAuth;
    readonly requireSession: typeof requireSession;
    readonly requireRole: typeof requireRole;
};
//# sourceMappingURL=context.d.ts.map