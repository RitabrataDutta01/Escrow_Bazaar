"use strict";
/**
 * Deals Router - tRPC procedures for deal management
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DealsRouter = exports.dealsRouter = void 0;
const zod_1 = require("zod");
const middleware_1 = require("../../shared/api/middleware");
const deals_1 = require("../deals");
// ============================================================================
// Input Schemas
// ============================================================================
const createDealSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(100),
    description: zod_1.z.string().min(1).max(5000),
    categoryId: zod_1.z.string().uuid(),
    type: zod_1.z.enum(['service', 'asset']),
    amountCents: zod_1.z.number().int().min(1000),
    currency: zod_1.z.enum(['USD', 'EUR', 'GBP']),
    feePayer: zod_1.z.enum(['buyer', 'seller', 'split']),
    deliverables: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string().min(1).max(200),
        description: zod_1.z.string().max(1000),
        acceptedFileTypes: zod_1.z.array(zod_1.z.string()).max(10).optional(),
        deadlineDays: zod_1.z.number().int().positive().optional(),
    })).min(1).max(20),
    milestones: zod_1.z.array(zod_1.z.object({
        sequence: zod_1.z.number().int().positive(),
        title: zod_1.z.string().min(1).max(200),
        description: zod_1.z.string().max(1000).optional(),
        amountCents: zod_1.z.number().int().positive(),
        dueAt: zod_1.z.date(),
    })).max(10).optional(),
    acceptanceWindowDays: zod_1.z.number().int().min(1).max(30).default(7),
    autoAcceptEnabled: zod_1.z.boolean().default(false),
    invitationExpiresHours: zod_1.z.number().int().min(1).max(720).default(72),
    invitationMessage: zod_1.z.string().max(500).optional(),
    counterpartyEmail: zod_1.z.string().email(),
});
const acceptInvitationSchema = zod_1.z.object({
    dealId: zod_1.z.string().uuid(),
    invitationToken: zod_1.z.string(),
});
const declineInvitationSchema = zod_1.z.object({
    dealId: zod_1.z.string().uuid(),
    invitationToken: zod_1.z.string(),
    reason: zod_1.z.string().max(500).optional(),
});
const revokeInvitationSchema = zod_1.z.object({
    dealId: zod_1.z.string().uuid(),
});
const getDealSchema = zod_1.z.object({
    dealId: zod_1.z.string().uuid(),
});
const getMyDealsSchema = zod_1.z.object({
    state: zod_1.z.enum(['DRAFT', 'INVITED', 'ACCEPTED', 'PAYMENT_PENDING', 'PAYMENT_AUTHORIZED', 'IN_PROGRESS', 'DELIVERED', 'DISPUTED', 'RESOLVED', 'RELEASED', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'REFUNDED']).optional(),
    role: zod_1.z.enum(['buyer', 'seller']).optional(),
    cursor: zod_1.z.string().optional(),
    limit: zod_1.z.number().int().min(1).max(100).default(20),
});
const getDealTimelineSchema = zod_1.z.object({
    dealId: zod_1.z.string().uuid(),
    cursor: zod_1.z.string().optional(),
    limit: zod_1.z.number().int().min(1).max(100).default(50),
});
// ============================================================================
// Deals Router
// ============================================================================
exports.dealsRouter = (0, middleware_1.router)({
    createDeal: middleware_1.protectedProcedure
        .input(createDealSchema)
        .mutation(async ({ input, ctx }) => {
        return deals_1.DealService.createDeal(ctx.user.id, input);
    }),
    getDealInvitation: middleware_1.publicProcedure
        .input(zod_1.z.object({ dealId: zod_1.z.string().uuid(), token: zod_1.z.string() }))
        .query(async ({ input }) => {
        return deals_1.DealService.getDealInvitation(input.dealId, input.token);
    }),
    acceptInvitation: middleware_1.protectedProcedure
        .input(acceptInvitationSchema)
        .mutation(async ({ input, ctx }) => {
        return deals_1.DealService.acceptInvitation(ctx.user.id, input.dealId, input.invitationToken);
    }),
    declineInvitation: middleware_1.protectedProcedure
        .input(declineInvitationSchema)
        .mutation(async ({ input, ctx }) => {
        await deals_1.DealService.declineInvitation(ctx.user.id, input.dealId, input.invitationToken, input.reason);
        return { success: true };
    }),
    revokeInvitation: middleware_1.protectedProcedure
        .input(revokeInvitationSchema)
        .mutation(async ({ input, ctx }) => {
        await deals_1.DealService.revokeInvitation(ctx.user.id, input.dealId);
        return { success: true };
    }),
    getDeal: middleware_1.protectedProcedure
        .input(getDealSchema)
        .query(async ({ input, ctx }) => {
        return deals_1.DealService.getDeal(ctx.user.id, input.dealId);
    }),
    getMyDeals: middleware_1.protectedProcedure
        .input(getMyDealsSchema)
        .query(async ({ input, ctx }) => {
        return deals_1.DealService.getMyDeals(ctx.user.id, input);
    }),
    getDealTimeline: middleware_1.protectedProcedure
        .input(getDealTimelineSchema)
        .query(async ({ input, ctx }) => {
        return deals_1.DealService.getDealTimeline(ctx.user.id, input.dealId, input.cursor, input.limit);
    }),
});
// ============================================================================
// Export all
// ============================================================================
exports.DealsRouter = { dealsRouter: exports.dealsRouter };
//# sourceMappingURL=router.js.map