"use strict";
/**
 * tRPC Context
 * Request context with user, session, and request ID
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Context = void 0;
exports.createContext = createContext;
exports.requireAuth = requireAuth;
exports.requireSession = requireSession;
exports.requireRole = requireRole;
const auth_1 = require("../../modules/auth");
const database_1 = require("../../shared/infrastructure/database");
const schema_1 = require("../../config/schema");
// ============================================================================
// Context Creation
// ============================================================================
async function createContext(opts) {
    const config = (0, schema_1.getConfig)();
    const sessionCookie = opts.headers.get('cookie');
    const sessionId = auth_1.lucia.readSessionCookie(sessionCookie ?? '');
    let user = null;
    let session = null;
    if (sessionId) {
        const result = await auth_1.lucia.validateSession(sessionId);
        if (result.session && result.user) {
            session = {
                id: result.session.id,
                userId: result.session.userId,
                expiresAt: result.session.expiresAt,
            };
            user = {
                id: result.user.id,
                email: result.user.email,
                emailVerified: result.user.emailVerified,
                verificationTier: result.user.verificationTier,
                mfaEnabled: result.user.mfaEnabled,
            };
        }
    }
    return {
        user,
        session,
        reqId: opts.reqId,
        config,
        prisma: database_1.prisma,
    };
}
// ============================================================================
// Authenticated Context
// ============================================================================
function requireAuth(ctx) {
    if (!ctx.user) {
        throw new Error('UNAUTHENTICATED');
    }
    return ctx.user;
}
function requireSession(ctx) {
    if (!ctx.session) {
        throw new Error('UNAUTHENTICATED');
    }
    return ctx.session;
}
// ============================================================================
// Role Checking
// ============================================================================
function requireRole(ctx, roles) {
    if (!ctx.user) {
        throw new Error('UNAUTHENTICATED');
    }
    const isAdmin = ctx.user.verificationTier === 'BUSINESS';
    if (roles.includes('admin') && !isAdmin) {
        throw new Error('UNAUTHORIZED');
    }
}
// ============================================================================
// Export all
// ============================================================================
exports.Context = {
    createContext,
    requireAuth,
    requireSession,
    requireRole,
};
//# sourceMappingURL=context.js.map