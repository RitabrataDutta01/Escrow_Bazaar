"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../../shared/api/trpc");
const index_1 = require("./index");
const prisma_1 = require("@escrow-pigeon/api/generated/prisma");
/**
 * adminRouter - tRPC procedures for platform administration
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC admin procedures for user management, stats, fee rules, payouts, admin actions log
 * Data schemas: Zod input validation, Prisma models (User, Deal, Payment, Listing, Dispute, FeeRule, AdminAction, PayoutSchedule), UserRole enum
 */
exports.adminRouter = (0, trpc_1.router)({
    /**
     * Get platform statistics
     */
    getStats: trpc_1.adminProcedure.query(async () => {
        return index_1.adminService.getStats();
    }),
    /**
     * Get all users with filters
     */
    getUsers: trpc_1.adminProcedure
        .input(zod_1.z.object({
        role: zod_1.z.nativeEnum(prisma_1.UserRole).optional(),
        verificationTier: zod_1.z.string().optional(),
        isActive: zod_1.z.boolean().optional(),
        search: zod_1.z.string().optional(),
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(20),
    }))
        .query(async ({ input }) => {
        return index_1.adminService.getUsers(input);
    }),
    /**
     * Get user by ID with full details
     */
    getUserById: trpc_1.adminProcedure
        .input(zod_1.z.object({ userId: zod_1.z.string().cuid() }))
        .query(async ({ input }) => {
        const user = await index_1.adminService.getUserById(input.userId);
        if (!user) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        }
        return user;
    }),
    /**
     * Update user
     */
    updateUser: trpc_1.adminProcedure
        .input(zod_1.z.object({
        userId: zod_1.z.string().cuid(),
        role: zod_1.z.nativeEnum(prisma_1.UserRole).optional(),
        verificationTier: zod_1.z.string().optional(),
        isActive: zod_1.z.boolean().optional(),
        displayName: zod_1.z.string().min(1).max(100).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const { userId, ...data } = input;
        return index_1.adminService.updateUser(userId, data);
    }),
    /**
     * Ban user
     */
    banUser: trpc_1.adminProcedure
        .input(zod_1.z.object({
        userId: zod_1.z.string().cuid(),
        reason: zod_1.z.string().min(10).max(500),
    }))
        .mutation(async ({ ctx, input }) => {
        return index_1.adminService.banUser(input.userId, ctx.session.user.id, input.reason);
    }),
    /**
     * Unban user
     */
    unbanUser: trpc_1.adminProcedure
        .input(zod_1.z.object({ userId: zod_1.z.string().cuid() }))
        .mutation(async ({ ctx, input }) => {
        return index_1.adminService.unbanUser(input.userId, ctx.session.user.id);
    }),
    /**
     * Get admin actions log
     */
    getAdminActions: trpc_1.adminProcedure
        .input(zod_1.z.object({
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(50),
    }))
        .query(async ({ input }) => {
        return index_1.adminService.getAdminActions(input.page, input.limit);
    }),
    /**
     * Get fee rules
     */
    getFeeRules: trpc_1.adminProcedure.query(async () => {
        return index_1.adminService.getFeeRules();
    }),
    /**
     * Create fee rule
     */
    createFeeRule: trpc_1.adminProcedure
        .input(zod_1.z.object({
        name: zod_1.z.string().min(1).max(100),
        type: zod_1.z.enum(['PERCENTAGE', 'FIXED']),
        value: zod_1.z.number().positive(),
        currency: zod_1.z.string().length(3).default('USD'),
        minAmountCents: zod_1.z.number().min(0).optional(),
        maxAmountCents: zod_1.z.number().min(0).optional(),
        appliesTo: zod_1.z.array(zod_1.z.string()).max(20).default([]),
        priority: zod_1.z.number().default(0),
    }))
        .mutation(async ({ input }) => {
        return index_1.adminService.createFeeRule(input);
    }),
    /**
     * Update fee rule
     */
    updateFeeRule: trpc_1.adminProcedure
        .input(zod_1.z.object({
        id: zod_1.z.string().cuid(),
        name: zod_1.z.string().min(1).max(100).optional(),
        type: zod_1.z.enum(['PERCENTAGE', 'FIXED']).optional(),
        value: zod_1.z.number().positive().optional(),
        currency: zod_1.z.string().length(3).optional(),
        minAmountCents: zod_1.z.number().min(0).optional(),
        maxAmountCents: zod_1.z.number().min(0).optional(),
        appliesTo: zod_1.z.array(zod_1.z.string()).max(20).optional(),
        priority: zod_1.z.number().optional(),
        isActive: zod_1.z.boolean().optional(),
    }))
        .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return index_1.adminService.updateFeeRule(id, data);
    }),
    /**
     * Delete fee rule
     */
    deleteFeeRule: trpc_1.adminProcedure
        .input(zod_1.z.object({ id: zod_1.z.string().cuid() }))
        .mutation(async ({ input }) => {
        return index_1.adminService.deleteFeeRule(input.id);
    }),
    /**
     * Get payout schedule
     */
    getPayoutSchedule: trpc_1.adminProcedure.query(async () => {
        return index_1.adminService.getPayoutSchedule();
    }),
    /**
     * Trigger manual payout
     */
    triggerPayout: trpc_1.adminProcedure
        .input(zod_1.z.object({ stripeAccountId: zod_1.z.string().cuid() }))
        .mutation(async ({ ctx, input }) => {
        return index_1.adminService.triggerPayout(input.stripeAccountId, ctx.session.user.id);
    }),
});
//# sourceMappingURL=router.js.map