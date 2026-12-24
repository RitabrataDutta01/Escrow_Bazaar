"use strict";
/**
 * Users Router - tRPC procedures for user profiles, verification, settings
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRouter = exports.userRouter = void 0;
const zod_1 = require("zod");
const middleware_1 = require("../../shared/api/middleware");
const users_1 = require("../users");
// ============================================================================
// Input Schemas
// ============================================================================
const updateProfileSchema = zod_1.z.object({
    displayName: zod_1.z.string().min(1).max(100).optional(),
    avatarUrl: zod_1.z.string().url().optional(),
    locale: zod_1.z.string().length(2).optional(),
    timezone: zod_1.z.string().optional(),
    currency: zod_1.z.string().length(3).optional(),
});
const startVerificationSchema = zod_1.z.object({
    tier: zod_1.z.enum(['VERIFIED', 'BUSINESS']),
});
const submitVerificationDocsSchema = zod_1.z.object({
    verificationId: zod_1.z.string().uuid(),
    documents: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.string(),
        url: zod_1.z.string().url(),
        name: zod_1.z.string(),
        size: zod_1.z.number().positive(),
        mimeType: zod_1.z.string(),
    })).min(1).max(10),
});
const updateNotificationPreferencesSchema = zod_1.z.object({
    email: zod_1.z.boolean().optional(),
    push: zod_1.z.boolean().optional(),
    inApp: zod_1.z.boolean().optional(),
    dealUpdates: zod_1.z.boolean().optional(),
    paymentUpdates: zod_1.z.boolean().optional(),
    disputeUpdates: zod_1.z.boolean().optional(),
    marketingEmails: zod_1.z.boolean().optional(),
});
const deleteAccountSchema = zod_1.z.object({
    password: zod_1.z.string(),
});
// ============================================================================
// Users Router
// ============================================================================
exports.userRouter = (0, middleware_1.router)({
    getProfile: middleware_1.protectedProcedure
        .query(async ({ ctx }) => {
        return users_1.UserService.getProfile(ctx.user.id);
    }),
    updateProfile: middleware_1.protectedProcedure
        .input(updateProfileSchema)
        .mutation(async ({ input, ctx }) => {
        return users_1.UserService.updateProfile(ctx.user.id, input);
    }),
    getVerificationStatus: middleware_1.protectedProcedure
        .query(async ({ ctx }) => {
        return users_1.UserService.getVerificationStatus(ctx.user.id);
    }),
    startVerification: middleware_1.protectedProcedure
        .input(startVerificationSchema)
        .mutation(async ({ input, ctx }) => {
        return users_1.UserService.startVerification(ctx.user.id, input.tier);
    }),
    submitVerificationDocs: middleware_1.protectedProcedure
        .input(submitVerificationDocsSchema)
        .mutation(async ({ input, ctx }) => {
        return users_1.UserService.submitVerificationDocs(ctx.user.id, input.verificationId, input.documents);
    }),
    getNotificationPreferences: middleware_1.protectedProcedure
        .query(async ({ ctx }) => {
        return users_1.UserService.getNotificationPreferences(ctx.user.id);
    }),
    updateNotificationPreferences: middleware_1.protectedProcedure
        .input(updateNotificationPreferencesSchema)
        .mutation(async ({ input, ctx }) => {
        return users_1.UserService.updateNotificationPreferences(ctx.user.id, input);
    }),
    deleteAccount: middleware_1.protectedProcedure
        .input(deleteAccountSchema)
        .mutation(async ({ input, ctx }) => {
        await users_1.UserService.deleteAccount(ctx.user.id, input.password);
        return { success: true };
    }),
    getVerificationLimits: middleware_1.protectedProcedure
        .query(async ({ ctx }) => {
        const status = await users_1.UserService.getVerificationStatus(ctx.user.id);
        return (0, users_1.getVerificationLimits)(status.tier);
    }),
});
// ============================================================================
// Export all
// ============================================================================
exports.UserRouter = { userRouter: exports.userRouter };
//# sourceMappingURL=router.js.map