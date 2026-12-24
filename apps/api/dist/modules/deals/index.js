"use strict";
/**
 * Deals Module - Core escrow functionality
 * Deal creation, invitation, acceptance, payment, delivery, completion
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Deals = exports.DealService = void 0;
exports.calculatePlatformFee = calculatePlatformFee;
exports.generateAgreementContent = generateAgreementContent;
const database_1 = require("../../shared/infrastructure/database");
const cache_1 = require("../../shared/infrastructure/cache");
const shared_1 = require("@escrow-pigeon/shared");
const shared_2 = require("@escrow-pigeon/shared");
// ============================================================================
// Fee Calculation
// ============================================================================
const DEFAULT_PLATFORM_FEE_BPS = 400;
const DEFAULT_PLATFORM_FEE_FIXED_CENTS = 30;
async function calculatePlatformFee(amountCents, currency, categoryId) {
    const feeCents = (amountCents * DEFAULT_PLATFORM_FEE_BPS) / 10000 + DEFAULT_PLATFORM_FEE_FIXED_CENTS;
    return Math.round(feeCents);
}
// ============================================================================
// Agreement Generation
// ============================================================================
function generateAgreementContent(input, buyerId, sellerId, dealId) {
    return {
        dealId,
        version: 1,
        title: input.title,
        description: input.description,
        type: input.type,
        amountCents: input.amountCents,
        currency: input.currency,
        feePayer: input.feePayer,
        platformFeeCents: 0,
        deliverables: input.deliverables,
        milestones: input.milestones || [],
        acceptanceWindowDays: input.acceptanceWindowDays,
        autoAcceptEnabled: input.autoAcceptEnabled,
        createdAt: new Date().toISOString(),
        parties: { buyer: buyerId, seller: sellerId },
        terms: [
            'Payment is held in escrow until delivery is accepted or dispute is resolved.',
            'Both parties must explicitly accept this agreement before payment can be initiated.',
            'Delivery must be completed within the agreed timeline.',
            'Disputes will be resolved through structured evidence review.',
            'Platform fees are deducted at settlement.',
        ],
    };
}
// ============================================================================
// Deal Service
// ============================================================================
class DealService {
    static async createDeal(buyerId, input) {
        const buyer = await database_1.prisma.user.findUnique({ where: { id: buyerId } });
        if (!buyer)
            throw new shared_2.NotFoundError('User', buyerId);
        let sellerId;
        if (input.counterpartyEmail) {
            const seller = await database_1.prisma.user.findUnique({ where: { email: input.counterpartyEmail } });
            if (!seller)
                throw new shared_2.NotFoundError('User', input.counterpartyEmail);
            if (seller.id === buyerId)
                throw new shared_2.ValidationError('Cannot create deal with yourself');
            sellerId = seller.id;
        }
        else {
            throw new shared_2.ValidationError('Counterparty email is required');
        }
        const amountCents = BigInt(input.amountCents);
        if (amountCents < 1000n)
            throw new shared_2.ValidationError('Minimum deal amount is $10.00');
        const { getVerificationLimits } = await import('../users');
        const buyerLimits = getVerificationLimits(buyer.verificationTier);
        if (amountCents > buyerLimits.maxDealAmountCents) {
            throw new shared_2.ValidationError(`Deal amount exceeds your limit of $${buyerLimits.maxDealAmountCents / 100}`);
        }
        const platformFeeCents = await calculatePlatformFee(input.amountCents, input.currency, input.categoryId);
        const agreementContent = generateAgreementContent(input, buyerId, sellerId, '');
        const agreementHash = await shared_1.AgreementHash.create(JSON.stringify(agreementContent));
        const deal = await database_1.prisma.deal.create({
            data: {
                buyerId,
                sellerId,
                amountCents,
                currency: input.currency,
                feePayer: input.feePayer.toUpperCase(),
                platformFeeCents: BigInt(platformFeeCents),
                agreementHash: agreementHash.getValue(),
                maxHoldDays: 90,
                expiresAt: new Date(Date.now() + input.invitationExpiresHours * 60 * 60 * 1000),
            },
        });
        const agreementContentFinal = generateAgreementContent(input, buyerId, sellerId, deal.id);
        const finalHash = await shared_1.AgreementHash.create(JSON.stringify(agreementContentFinal));
        await database_1.prisma.agreement.create({
            data: {
                dealId: deal.id,
                version: 1,
                contentHash: finalHash.getValue(),
                contentJson: agreementContentFinal,
            },
        });
        const invitationToken = shared_1.InvitationToken.create();
        const invitationKey = `invitation:${invitationToken.getValue()}`;
        await cache_1.redis.setex(invitationKey, input.invitationExpiresHours * 3600, JSON.stringify({
            dealId: deal.id,
            inviterId: buyerId,
            counterpartyEmail: input.counterpartyEmail,
        }));
        await database_1.prisma.dealTimelineEvent.create({
            data: { dealId: deal.id, eventType: 'DEAL_CREATED', eventData: { createdBy: buyerId } },
        });
        const invitationUrl = `${process.env.APP_URL}/deal/${deal.id}?token=${invitationToken.getValue()}`;
        return { dealId: deal.id, invitationUrl, expiresAt: new Date(Date.now() + input.invitationExpiresHours * 60 * 60 * 1000) };
    }
    static async getDealInvitation(dealId, token) {
        const invitationKey = `invitation:${token}`;
        const invitationData = await cache_1.redis.get(invitationKey);
        if (!invitationData)
            return null;
        const deal = await database_1.prisma.deal.findUnique({
            where: { id: dealId },
            include: {
                buyer: { select: { id: true, displayName: true, avatarUrl: true, verificationTier: true } },
                agreements: { where: { version: 1 }, take: 1 },
            },
        });
        if (!deal || deal.state !== 'DRAFT')
            return null;
        const invitation = JSON.parse(invitationData);
        if (invitation.dealId !== dealId)
            return null;
        return {
            dealId: deal.id,
            title: deal.agreements[0]?.contentJson?.title || '',
            description: deal.agreements[0]?.contentJson?.description || '',
            amountCents: Number(deal.amountCents),
            currency: deal.currency,
            type: deal.agreements[0]?.contentJson?.type || 'service',
            creator: deal.buyer,
            deliverables: deal.agreements[0]?.contentJson?.deliverables || [],
            milestones: deal.agreements[0]?.contentJson?.milestones || [],
            acceptanceWindowDays: deal.agreements[0]?.contentJson?.acceptanceWindowDays || 7,
            expiresAt: deal.expiresAt || new Date(Date.now() + 72 * 3600 * 1000),
        };
    }
    static async acceptInvitation(userId, dealId, token) {
        const invitationKey = `invitation:${token}`;
        const invitationData = await cache_1.redis.get(invitationKey);
        if (!invitationData)
            throw new shared_2.ValidationError('Invalid or expired invitation');
        const invitation = JSON.parse(invitationData);
        if (invitation.dealId !== dealId)
            throw new shared_2.ValidationError('Invalid invitation');
        const deal = await database_1.prisma.deal.findUnique({
            where: { id: dealId },
            include: { agreements: { where: { version: 1 } } },
        });
        if (!deal)
            throw new shared_2.NotFoundError('Deal', dealId);
        if (deal.state !== 'DRAFT' && deal.state !== 'INVITED')
            throw new shared_2.ConflictError('Deal cannot be accepted');
        const agreement = deal.agreements[0];
        if (!agreement)
            throw new shared_2.NotFoundError('Agreement', '1');
        const isBuyer = deal.buyerId === userId;
        const isSeller = deal.sellerId === userId;
        if (!isBuyer && !isSeller)
            throw new shared_2.ForbiddenError('Not a party to this deal');
        const updates = {};
        if (isBuyer) {
            updates.buyerAccepted = true;
            updates.buyerAcceptedAt = new Date();
        }
        else {
            updates.sellerAccepted = true;
            updates.sellerAcceptedAt = new Date();
        }
        await database_1.prisma.agreement.update({ where: { id: agreement.id }, data: updates });
        const updatedAgreement = await database_1.prisma.agreement.findUnique({ where: { id: agreement.id } });
        if (updatedAgreement.buyerAccepted && updatedAgreement.sellerAccepted) {
            await database_1.prisma.deal.update({ where: { id: dealId }, data: { state: 'ACCEPTED' } });
            await database_1.prisma.dealTimelineEvent.create({ data: { dealId, eventType: 'AGREEMENT_ACCEPTED', eventData: { acceptedBy: userId } } });
        }
        else {
            await database_1.prisma.deal.update({ where: { id: dealId }, data: { state: 'INVITED' } });
        }
        await cache_1.redis.del(invitationKey);
        return { deal: await database_1.prisma.deal.findUnique({ where: { id: dealId } }), agreement: updatedAgreement };
    }
    static async declineInvitation(userId, dealId, token, reason) {
        const invitationKey = `invitation:${token}`;
        const invitationData = await cache_1.redis.get(invitationKey);
        if (!invitationData)
            throw new shared_2.ValidationError('Invalid or expired invitation');
        const deal = await database_1.prisma.deal.findUnique({ where: { id: dealId } });
        if (!deal)
            throw new shared_2.NotFoundError('Deal', dealId);
        const isBuyer = deal.buyerId === userId;
        const isSeller = deal.sellerId === userId;
        if (!isBuyer && !isSeller)
            throw new shared_2.ForbiddenError('Not a party to this deal');
        await database_1.prisma.deal.update({ where: { id: dealId }, data: { state: 'CANCELLED', updatedAt: new Date() } });
        await database_1.prisma.dealTimelineEvent.create({ data: { dealId, eventType: 'DEAL_CANCELLED', eventData: { cancelledBy: userId, reason } } });
        await cache_1.redis.del(invitationKey);
    }
    static async revokeInvitation(userId, dealId) {
        const deal = await database_1.prisma.deal.findUnique({ where: { id: dealId } });
        if (!deal)
            throw new shared_2.NotFoundError('Deal', dealId);
        if (deal.buyerId !== userId)
            throw new shared_2.ForbiddenError('Only deal creator can revoke invitation');
        await database_1.prisma.deal.update({ where: { id: dealId }, data: { state: 'CANCELLED', updatedAt: new Date() } });
        await database_1.prisma.dealTimelineEvent.create({ data: { dealId, eventType: 'DEAL_CANCELLED', eventData: { cancelledBy: userId, reason: 'Revoked by creator' } } });
    }
    static async getDeal(userId, dealId) {
        const deal = await database_1.prisma.deal.findUnique({
            where: { id: dealId },
            include: {
                buyer: { select: { id: true, displayName: true, avatarUrl: true, verificationTier: true } },
                seller: { select: { id: true, displayName: true, avatarUrl: true, verificationTier: true } },
                agreements: { orderBy: { version: 'desc' }, take: 1 },
                milestones: { include: { evidence: true }, orderBy: { sequence: 'asc' } },
                evidence: { orderBy: { submittedAt: 'desc' } },
                payments: { orderBy: { createdAt: 'desc' }, take: 1 },
                disputes: { orderBy: { createdAt: 'desc' }, take: 1 },
                timelineEvents: { orderBy: { createdAt: 'asc' } },
            },
        });
        if (!deal)
            return null;
        if (deal.buyerId !== userId && deal.sellerId !== userId)
            throw new shared_2.ForbiddenError('Not a party to this deal');
        const role = deal.buyerId === userId ? 'buyer' : 'seller';
        const counterparty = role === 'buyer' ? deal.seller : deal.buyer;
        return {
            id: deal.id,
            title: deal.agreements[0]?.contentJson?.title || '',
            description: deal.agreements[0]?.contentJson?.description || '',
            amountCents: Number(deal.amountCents),
            currency: deal.currency,
            state: deal.state,
            role,
            counterparty,
            agreement: deal.agreements[0] ? {
                version: deal.agreements[0].version,
                contentHash: deal.agreements[0].contentHash,
                content: deal.agreements[0].contentJson,
                buyerAccepted: deal.agreements[0].buyerAccepted,
                buyerAcceptedAt: deal.agreements[0].buyerAcceptedAt,
                sellerAccepted: deal.agreements[0].sellerAccepted,
                sellerAcceptedAt: deal.agreements[0].sellerAcceptedAt,
            } : null,
            milestones: deal.milestones,
            payment: deal.payments[0] ? { id: deal.payments[0].id, provider: deal.payments[0].provider, amountCents: Number(deal.payments[0].amountCents), currency: deal.payments[0].currency, state: deal.payments[0].state, authorizedAt: deal.payments[0].authorizedAt, capturedAt: deal.payments[0].capturedAt } : undefined,
            evidence: deal.evidence,
            timeline: deal.timelineEvents,
            dispute: deal.disputes[0] ? { id: deal.disputes[0].id, reasonCategory: deal.disputes[0].reasonCategory, state: deal.disputes[0].state } : undefined,
            createdAt: deal.createdAt, updatedAt: deal.updatedAt,
        };
    }
    static async getMyDeals(userId, options = {}) {
        const { state, role, cursor, limit = 20 } = options;
        const where = { OR: [{ buyerId: userId }, { sellerId: userId }], deletedAt: null };
        if (state)
            where.state = state;
        if (role === 'buyer')
            where.buyerId = userId;
        if (role === 'seller')
            where.sellerId = userId;
        const deals = await database_1.prisma.deal.findMany({
            where, orderBy: { updatedAt: 'desc' }, take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            include: { buyer: { select: { id: true, displayName: true, avatarUrl: true, verificationTier: true } }, seller: { select: { id: true, displayName: true, avatarUrl: true, verificationTier: true } }, agreements: { where: { version: 1 }, take: 1 } },
        });
        let nextCursor;
        if (deals.length > limit) {
            const nextDeal = deals.pop();
            nextCursor = nextDeal.id;
        }
        return { items: deals.map(deal => ({ id: deal.id, title: deal.agreements[0]?.contentJson?.title || '', amountCents: Number(deal.amountCents), currency: deal.currency, state: deal.state, role: deal.buyerId === userId ? 'buyer' : 'seller', counterparty: deal.buyerId === userId ? deal.seller : deal.buyer, createdAt: deal.createdAt, updatedAt: deal.updatedAt })), nextCursor, hasMore: !!nextCursor };
    }
    static async getDealTimeline(userId, dealId, cursor, limit = 50) {
        const deal = await database_1.prisma.deal.findUnique({ where: { id: dealId } });
        if (!deal)
            throw new shared_2.NotFoundError('Deal', dealId);
        if (deal.buyerId !== userId && deal.sellerId !== userId)
            throw new shared_2.ForbiddenError('Not a party to this deal');
        const events = await database_1.prisma.dealTimelineEvent.findMany({ where: { dealId }, orderBy: { createdAt: 'desc' }, take: limit + 1, cursor: cursor ? { id: cursor } : undefined });
        let nextCursor;
        if (events.length > limit) {
            const nextEvent = events.pop();
            nextCursor = nextEvent.id;
        }
        return { items: events, nextCursor, hasMore: !!nextCursor };
    }
}
exports.DealService = DealService;
// ============================================================================
// Export all
// ============================================================================
exports.Deals = { DealService };
//# sourceMappingURL=index.js.map