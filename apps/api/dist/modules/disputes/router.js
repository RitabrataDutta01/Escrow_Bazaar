"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disputesRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../../shared/api/trpc");
const index_1 = require("./index");
const prisma_1 = require("@escrow-pigeon/api/generated/prisma");
/**
 * disputesRouter - tRPC procedures for dispute management
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC procedures for dispute CRUD, evidence, messages, escalation, resolution (protected + admin)
 * Data schemas: Zod input validation, Prisma models (Dispute, DisputeEvidence, DisputeMessage, Deal), DisputeStatus enum
 */
exports.disputesRouter = (0, trpc_1.router)({
    /**
     * Create a new dispute
     */
    create: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        dealId: zod_1.z.string().cuid(),
        reason: zod_1.z.string().min(5).max(200),
        description: zod_1.z.string().max(5000).optional(),
        evidence: zod_1.z.array(zod_1.z.string().url()).max(10).default([]),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.disputesService.createDispute({ ...input, raisedById: user.id });
    }),
    /**
     * Get dispute by ID
     */
    getById: trpc_1.protectedProcedure
        .input(zod_1.z.object({ id: zod_1.z.string().cuid() }))
        .query(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const dispute = await index_1.disputesService.getDispute(input.id);
        if (!dispute) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Dispute not found' });
        }
        // Verify user is part of the deal or admin
        const isParticipant = dispute.deal.buyerId === user.id || dispute.deal.sellerId === user.id;
        const isAdmin = user.role === 'ADMIN' || user.role === 'MODERATOR';
        if (!isParticipant && !isAdmin) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Not authorized to view this dispute' });
        }
        return dispute;
    }),
    /**
     * Get my disputes
     */
    getMyDisputes: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        status: zod_1.z.nativeEnum(prisma_1.DisputeStatus).optional(),
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(20),
    }))
        .query(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.disputesService.getDisputes({ ...input, raisedById: user.id });
    }),
    /**
     * Add evidence to dispute
     */
    addEvidence: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        disputeId: zod_1.z.string().cuid(),
        type: zod_1.z.enum(['DOCUMENT', 'SCREENSHOT', 'MESSAGE', 'FILE', 'OTHER']),
        content: zod_1.z.string().max(10000).optional(),
        fileUrl: zod_1.z.string().url().optional(),
        fileName: zod_1.z.string().max(255).optional(),
        fileSize: zod_1.z.number().max(50 * 1024 * 1024).optional(), // 50MB max
        mimeType: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.disputesService.addEvidence({ ...input, submittedById: user.id });
    }),
    /**
     * Add message to dispute
     */
    addMessage: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        disputeId: zod_1.z.string().cuid(),
        content: zod_1.z.string().min(1).max(5000),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.disputesService.addMessage({ ...input, senderId: user.id });
    }),
    /**
     * Escalate dispute
     */
    escalate: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        disputeId: zod_1.z.string().cuid(),
        reason: zod_1.z.string().min(10).max(1000),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.disputesService.escalateDispute(input.disputeId, user.id, input.reason);
    }),
    // ============================================================================
    // Admin / Reviewer Procedures
    // ============================================================================
    /**
     * Get all disputes (admin)
     */
    list: trpc_1.adminProcedure
        .input(zod_1.z.object({
        status: zod_1.z.nativeEnum(prisma_1.DisputeStatus).optional(),
        dealId: zod_1.z.string().cuid().optional(),
        raisedById: zod_1.z.string().cuid().optional(),
        assignedToId: zod_1.z.string().cuid().optional(),
        page: zod_1.z.number().min(1).default(1),
        limit: zod_1.z.number().min(1).max(100).default(20),
    }))
        .query(async ({ input }) => {
        return index_1.disputesService.getDisputes(input);
    }),
    /**
     * Assign dispute to reviewer (admin)
     */
    assignReviewer: trpc_1.adminProcedure
        .input(zod_1.z.object({
        disputeId: zod_1.z.string().cuid(),
        reviewerId: zod_1.z.string().cuid(),
    }))
        .mutation(async ({ input }) => {
        return index_1.disputesService.assignReviewer(input.disputeId, input.reviewerId);
    }),
    /**
     * Resolve dispute (reviewer/admin)
     */
    resolve: trpc_1.adminProcedure
        .input(zod_1.z.object({
        disputeId: zod_1.z.string().cuid(),
        resolution: zod_1.z.nativeEnum(prisma_1.DisputeResolution),
        resolutionNotes: zod_1.z.string().max(5000).optional(),
        refundAmountCents: zod_1.z.number().min(0).optional(),
        releaseAmountCents: zod_1.z.number().min(0).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        return index_1.disputesService.resolveDispute({ ...input, resolverId: user.id });
    }),
    /**
     * Get dispute statistics (admin)
     */
    getStats: trpc_1.adminProcedure.query(async () => {
        return index_1.disputesService.getStats();
    }),
});
//# sourceMappingURL=router.js.map