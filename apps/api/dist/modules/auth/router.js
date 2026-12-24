"use strict";
/**
 * Auth Router - tRPC procedures for authentication
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthRouter = exports.authRouter = void 0;
const zod_1 = require("zod");
const middleware_1 = require("../../shared/api/middleware");
const auth_1 = require("../auth");
// ============================================================================
// Input Schemas
// ============================================================================
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(12).max(128),
    displayName: zod_1.z.string().min(1).max(100).optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
    mfaCode: zod_1.z.string().length(6).optional(),
});
const verifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string().uuid(),
});
const requestPasswordResetSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
});
const resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().uuid(),
    password: zod_1.z.string().min(12).max(128),
});
const verifyMFASchema = zod_1.z.object({
    code: zod_1.z.string().length(6),
});
const disableMFASchema = zod_1.z.object({
    password: zod_1.z.string(),
});
// ============================================================================
// Auth Router
// ============================================================================
exports.authRouter = (0, middleware_1.router)({
    register: middleware_1.publicProcedure
        .input(registerSchema)
        .mutation(async ({ input }) => {
        const user = await auth_1.AuthService.register(input.email, input.password, input.displayName);
        return { user };
    }),
    login: middleware_1.publicProcedure
        .input(loginSchema)
        .mutation(async ({ input, ctx }) => {
        const { user, session } = await auth_1.AuthService.login(input.email, input.password, input.mfaCode);
        const sessionCookie = auth_1.lucia.createSessionCookie(session.id);
        ctx.headers.append('Set-Cookie', sessionCookie.serialize());
        return { user, session };
    }),
    logout: middleware_1.protectedProcedure
        .mutation(async ({ ctx }) => {
        const sessionCookie = auth_1.lucia.createBlankSessionCookie();
        ctx.headers.append('Set-Cookie', sessionCookie.serialize());
        await auth_1.AuthService.logout(ctx.session.id);
        return { success: true };
    }),
    verifyEmail: middleware_1.publicProcedure
        .input(verifyEmailSchema)
        .mutation(async ({ input }) => {
        await auth_1.AuthService.verifyEmail(input.token);
        return { success: true };
    }),
    requestPasswordReset: middleware_1.publicProcedure
        .input(requestPasswordResetSchema)
        .mutation(async ({ input }) => {
        await auth_1.AuthService.requestPasswordReset(input.email);
        return { success: true };
    }),
    resetPassword: middleware_1.publicProcedure
        .input(resetPasswordSchema)
        .mutation(async ({ input }) => {
        await auth_1.AuthService.resetPassword(input.token, input.password);
        return { success: true };
    }),
    enableMFA: middleware_1.protectedProcedure
        .mutation(async ({ ctx }) => {
        const result = await auth_1.AuthService.enableMFA(ctx.user.id);
        return result;
    }),
    verifyMFA: middleware_1.protectedProcedure
        .input(verifyMFASchema)
        .mutation(async ({ input, ctx }) => {
        await auth_1.AuthService.verifyMFA(ctx.user.id, input.code);
        return { success: true };
    }),
    disableMFA: middleware_1.protectedProcedure
        .input(disableMFASchema)
        .mutation(async ({ input, ctx }) => {
        await auth_1.AuthService.disableMFA(ctx.user.id, input.password);
        return { success: true };
    }),
    getSession: middleware_1.publicProcedure
        .query(async ({ ctx }) => {
        if (!ctx.session)
            return { user: null, session: null };
        const result = await auth_1.lucia.validateSession(ctx.session.id);
        if (!result.session || !result.user) {
            return { user: null, session: null };
        }
        return {
            user: {
                id: result.user.id,
                email: result.user.email,
                emailVerified: result.user.emailVerified,
                verificationTier: result.user.verificationTier,
                mfaEnabled: result.user.mfaEnabled,
            },
            session: {
                id: result.session.id,
                userId: result.session.userId,
                expiresAt: result.session.expiresAt,
            },
        };
    }),
});
// ============================================================================
// Export all
// ============================================================================
exports.AuthRouter = { authRouter: exports.authRouter };
//# sourceMappingURL=router.js.map