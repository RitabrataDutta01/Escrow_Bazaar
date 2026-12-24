"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disputesService = exports.DisputesService = void 0;
const database_1 = require("../../shared/infrastructure/database");
const server_1 = require("@trpc/server");
class DisputesService {
    /**
     * Create a new dispute
     */
    async createDispute(params) {
        const deal = await database_1.prisma.deal.findUnique({
            where: { id: params.dealId },
            include: { buyer: true, seller: true },
        });
        if (!deal) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Deal not found' });
        }
        // Verify user is part of the deal
        if (deal.buyerId !== params.raisedById && deal.sellerId !== params.raisedById) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only deal participants can raise disputes' });
        }
        // Check if deal is in a state where dispute can be raised
        if (!['PAYMENT_AUTHORIZED', 'IN_PROGRESS', 'DELIVERED'].includes(deal.state)) {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: 'Dispute can only be raised during active deal phases',
            });
        }
        // Check for existing open dispute
        const existingDispute = await database_1.prisma.dispute.findFirst({
            where: { dealId: params.dealId, status: { in: ['OPEN', 'UNDER_REVIEW', 'EVIDENCE_REQUIRED'] } },
        });
        if (existingDispute) {
            throw new server_1.TRPCError({ code: 'CONFLICT', message: 'An open dispute already exists for this deal' });
        }
        const dispute = await database_1.prisma.dispute.create({
            data: {
                dealId: params.dealId,
                raisedById: params.raisedById,
                reason: params.reason,
                description: params.description,
                evidence: params.evidence || [],
                status: 'OPEN',
            },
            include: {
                deal: { select: { id: true, title: true, state: true, buyerId: true, sellerId: true } },
                raisedBy: { select: { id: true, email: true, displayName: true } },
            },
        });
        // Update deal state to DISPUTED
        await database_1.prisma.deal.update({
            where: { id: params.dealId },
            data: { state: 'DISPUTED' },
        });
        // Create timeline event
        await database_1.prisma.dealTimeline.create({
            data: {
                dealId: params.dealId,
                eventType: 'DISPUTE_OPENED',
                metadata: { disputeId: dispute.id, raisedById: params.raisedById, reason: params.reason },
            },
        });
        return dispute;
    }
    /**
     * Get dispute by ID
     */
    async getDispute(id) {
        return database_1.prisma.dispute.findUnique({
            where: { id },
            include: {
                deal: {
                    include: {
                        buyer: { select: { id: true, email: true, displayName: true } },
                        seller: { select: { id: true, email: true, displayName: true } },
                        agreement: true,
                        payment: true,
                    },
                },
                raisedBy: { select: { id: true, email: true, displayName: true } },
                assignedTo: { select: { id: true, email: true, displayName: true } },
                evidence: { orderBy: { createdAt: 'desc' } },
                messages: { orderBy: { createdAt: 'asc' }, include: { sender: { select: { id: true, displayName: true } } } },
            },
        });
    }
    /**
     * Get disputes with filters
     */
    async getDisputes(filters) {
        const { status, dealId, raisedById, assignedToId, page = 1, limit = 20 } = filters;
        const where = {
            ...(status && { status }),
            ...(dealId && { dealId }),
            ...(raisedById && { raisedById }),
            ...(assignedToId && { assignedToId }),
        };
        const [items, total] = await Promise.all([
            database_1.prisma.dispute.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    deal: { select: { id: true, title: true, state: true } },
                    raisedBy: { select: { id: true, displayName: true } },
                    assignedTo: { select: { id: true, displayName: true } },
                },
            }),
            database_1.prisma.dispute.count({ where }),
        ]);
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    /**
     * Add evidence to dispute
     */
    async addEvidence(params) {
        const dispute = await database_1.prisma.dispute.findUnique({ where: { id: params.disputeId } });
        if (!dispute) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Dispute not found' });
        }
        // Verify user is part of the deal
        const deal = await database_1.prisma.deal.findUnique({ where: { id: dispute.dealId } });
        if (!deal || (deal.buyerId !== params.submittedById && deal.sellerId !== params.submittedById)) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only deal participants can submit evidence' });
        }
        const evidence = await database_1.prisma.disputeEvidence.create({
            data: {
                disputeId: params.disputeId,
                submittedById: params.submittedById,
                type: params.type,
                content: params.content,
                fileUrl: params.fileUrl,
                fileName: params.fileName,
                fileSize: params.fileSize,
                mimeType: params.mimeType,
            },
        });
        // Update dispute status to EVIDENCE_REQUIRED if it was OPEN
        if (dispute.status === 'OPEN') {
            await database_1.prisma.dispute.update({
                where: { id: params.disputeId },
                data: { status: 'EVIDENCE_REQUIRED' },
            });
        }
        return evidence;
    }
    /**
     * Add message to dispute
     */
    async addMessage(params) {
        const dispute = await database_1.prisma.dispute.findUnique({ where: { id: params.disputeId } });
        if (!dispute) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Dispute not found' });
        }
        // Verify user is part of the deal or assigned reviewer
        const deal = await database_1.prisma.deal.findUnique({ where: { id: dispute.dealId } });
        const isParticipant = deal && (deal.buyerId === params.senderId || deal.sellerId === params.senderId);
        const isReviewer = dispute.assignedToId === params.senderId;
        const isAdmin = false; // Would check admin role
        if (!isParticipant && !isReviewer && !isAdmin) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Not authorized to message in this dispute' });
        }
        return database_1.prisma.disputeMessage.create({
            data: {
                disputeId: params.disputeId,
                senderId: params.senderId,
                content: params.content,
            },
            include: { sender: { select: { id: true, displayName: true } } },
        });
    }
    /**
     * Assign dispute to reviewer (admin)
     */
    async assignReviewer(disputeId, reviewerId) {
        const dispute = await database_1.prisma.dispute.findUnique({ where: { id: disputeId } });
        if (!dispute) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Dispute not found' });
        }
        // Verify reviewer exists and has appropriate role
        const reviewer = await database_1.prisma.user.findUnique({ where: { id: reviewerId } });
        if (!reviewer || !['ADMIN', 'MODERATOR'].includes(reviewer.role)) {
            throw new server_1.TRPCError({ code: 'BAD_REQUEST', message: 'Invalid reviewer' });
        }
        return database_1.prisma.dispute.update({
            where: { id: disputeId },
            data: { assignedToId: reviewerId, status: 'UNDER_REVIEW' },
            include: { assignedTo: { select: { id: true, displayName: true } } },
        });
    }
    /**
     * Resolve dispute (reviewer/admin)
     */
    async resolveDispute(params) {
        const dispute = await database_1.prisma.dispute.findUnique({
            where: { id: params.disputeId },
            include: { deal: true },
        });
        if (!dispute) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Dispute not found' });
        }
        // Verify resolver is assigned reviewer or admin
        const isReviewer = dispute.assignedToId === params.resolverId;
        const resolver = await database_1.prisma.user.findUnique({ where: { id: params.resolverId } });
        const isAdmin = resolver && ['ADMIN', 'MODERATOR'].includes(resolver.role);
        if (!isReviewer && !isAdmin) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only assigned reviewer or admin can resolve dispute' });
        }
        if (dispute.status === 'RESOLVED') {
            throw new server_1.TRPCError({ code: 'BAD_REQUEST', message: 'Dispute already resolved' });
        }
        const resolvedDispute = await database_1.prisma.dispute.update({
            where: { id: params.disputeId },
            data: {
                status: 'RESOLVED',
                resolution: params.resolution,
                resolutionNotes: params.resolutionNotes,
                resolvedAt: new Date(),
                resolvedById: params.resolverId,
            },
        });
        // Update deal state based on resolution
        let newDealState = dispute.deal.state;
        if (params.resolution === 'BUYER_WINS') {
            newDealState = 'REFUNDED';
        }
        else if (params.resolution === 'SELLER_WINS') {
            newDealState = 'RELEASED';
        }
        else if (params.resolution === 'PARTIAL_REFUND') {
            newDealState = 'RESOLVED';
        }
        await database_1.prisma.deal.update({
            where: { id: dispute.dealId },
            data: { state: newDealState },
        });
        // Create timeline event
        await database_1.prisma.dealTimeline.create({
            data: {
                dealId: dispute.dealId,
                eventType: 'DISPUTE_RESOLVED',
                metadata: {
                    disputeId: params.disputeId,
                    resolution: params.resolution,
                    resolverId: params.resolverId,
                    refundAmountCents: params.refundAmountCents,
                    releaseAmountCents: params.releaseAmountCents,
                },
            },
        });
        return resolvedDispute;
    }
    /**
     * Escalate dispute (request admin intervention)
     */
    async escalateDispute(disputeId, userId, reason) {
        const dispute = await database_1.prisma.dispute.findUnique({ where: { id: disputeId } });
        if (!dispute) {
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Dispute not found' });
        }
        // Verify user is part of the deal
        const deal = await database_1.prisma.deal.findUnique({ where: { id: dispute.dealId } });
        if (!deal || (deal.buyerId !== userId && deal.sellerId !== userId)) {
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Only deal participants can escalate' });
        }
        return database_1.prisma.dispute.update({
            where: { id: disputeId },
            data: { status: 'ESCALATED', metadata: { escalationReason: reason, escalatedBy: userId, escalatedAt: new Date() } },
        });
    }
    /**
     * Get dispute stats (admin)
     */
    async getStats() {
        const [total, open, underReview, resolved, escalated] = await Promise.all([
            database_1.prisma.dispute.count(),
            database_1.prisma.dispute.count({ where: { status: 'OPEN' } }),
            database_1.prisma.dispute.count({ where: { status: 'UNDER_REVIEW' } }),
            database_1.prisma.dispute.count({ where: { status: 'RESOLVED' } }),
            database_1.prisma.dispute.count({ where: { status: 'ESCALATED' } }),
        ]);
        const resolutions = await database_1.prisma.dispute.groupBy({
            by: ['resolution'],
            where: { status: 'RESOLVED' },
            _count: true,
        });
        return { total, open, underReview, resolved, escalated, resolutions };
    }
}
exports.DisputesService = DisputesService;
exports.disputesService = new DisputesService();
//# sourceMappingURL=index.js.map