"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentsRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../../shared/api/trpc");
const index_1 = require("./index");
const schema_1 = require("../../config/schema");
/**
 * paymentsRouter - tRPC procedures for Stripe Connect payments
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC procedures for Stripe Connect onboarding, PaymentIntent creation/confirmation, fund release, refunds, admin operations
 * Data schemas: Zod input validation, Prisma models (Payment, Deal, StripeAccount, DealTimeline)
 */
exports.paymentsRouter = (0, trpc_1.router)({
    /**
     * Create or get Stripe Connect account for current user
     */
    createConnectAccount: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        country: zod_1.z.string().default('US'),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const account = await index_1.paymentService.createConnectAccount(user.id, user.email, input.country);
        return { accountId: account.id };
    }),
    /**
     * Get Connect account onboarding link
     */
    getOnboardingLink: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        refreshUrl: zod_1.z.string().url(),
        returnUrl: zod_1.z.string().url(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const dbAccount = await ctx.prisma.stripeAccount.findUnique({
            where: { userId: user.id },
        });
        if (!dbAccount) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Stripe Connect account not found. Create one first.',
            });
        }
        const accountLink = await index_1.paymentService.createAccountLink(dbAccount.stripeAccountId, input.refreshUrl, input.returnUrl);
        return { url: accountLink.url };
    }),
    /**
     * Get current user's Connect account status
     */
    getAccountStatus: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        const user = ctx.session.user;
        return index_1.paymentService.getAccountStatus(user.id);
    }),
    /**
     * Get Express Dashboard link for seller
     */
    getDashboardLink: trpc_1.protectedProcedure.mutation(async ({ ctx }) => {
        const user = ctx.session.user;
        const dbAccount = await ctx.prisma.stripeAccount.findUnique({
            where: { userId: user.id },
        });
        if (!dbAccount) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Stripe Connect account not found',
            });
        }
        const url = await index_1.paymentService.createDashboardLink(dbAccount.stripeAccountId);
        return { url };
    }),
    /**
     * Create PaymentIntent for a deal (buyer initiates payment)
     */
    createPaymentIntent: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        dealId: zod_1.z.string().cuid(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const deal = await ctx.prisma.deal.findUnique({
            where: { id: input.dealId },
            include: {
                agreement: true,
                buyer: true,
                seller: true,
            },
        });
        if (!deal) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Deal not found',
            });
        }
        // Verify user is the buyer
        if (deal.buyerId !== user.id) {
            throw new server_1.TRPCError({
                code: 'FORBIDDEN',
                message: 'Only the buyer can initiate payment',
            });
        }
        // Verify deal is in correct state
        if (deal.state !== 'ACCEPTED' && deal.state !== 'PAYMENT_PENDING') {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: `Deal must be in ACCEPTED or PAYMENT_PENDING state, current: ${deal.state}`,
            });
        }
        // Verify agreement is fully accepted
        if (!deal.agreement?.buyerAccepted || !deal.agreement?.sellerAccepted) {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: 'Both parties must accept the agreement before payment',
            });
        }
        // Get platform fee from config
        const config = (0, schema_1.getConfig)();
        const platformFeePercent = config.platform.feePercent;
        const paymentIntent = await index_1.paymentService.createPaymentIntent({
            dealId: deal.id,
            amountCents: deal.amountCents,
            currency: deal.currency,
            buyerId: deal.buyerId,
            sellerId: deal.sellerId,
            applicationFeePercent: platformFeePercent,
            metadata: {
                dealTitle: deal.title,
            },
        });
        // Update deal state to PAYMENT_PENDING
        await ctx.prisma.deal.update({
            where: { id: deal.id },
            data: { state: 'PAYMENT_PENDING' },
        });
        await ctx.prisma.dealTimeline.create({
            data: {
                dealId: deal.id,
                eventType: 'PAYMENT_INITIATED',
                metadata: { paymentIntentId: paymentIntent.id },
            },
        });
        return {
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
        };
    }),
    /**
     * Confirm payment (buyer submits payment method)
     */
    confirmPayment: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        paymentIntentId: zod_1.z.string(),
        paymentMethodId: zod_1.z.string(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        // Verify payment belongs to user
        const payment = await ctx.prisma.payment.findUnique({
            where: { stripePaymentIntentId: input.paymentIntentId },
            include: { deal: true },
        });
        if (!payment || payment.deal.buyerId !== user.id) {
            throw new server_1.TRPCError({
                code: 'FORBIDDEN',
                message: 'Not authorized to confirm this payment',
            });
        }
        const paymentIntent = await index_1.paymentService.confirmPaymentIntent(input.paymentIntentId, input.paymentMethodId);
        return {
            status: paymentIntent.status,
            clientSecret: paymentIntent.client_secret,
        };
    }),
    /**
     * Release funds to seller (buyer accepts delivery)
     */
    releaseFunds: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        dealId: zod_1.z.string().cuid(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const deal = await ctx.prisma.deal.findUnique({
            where: { id: input.dealId },
        });
        if (!deal) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Deal not found',
            });
        }
        // Verify user is the buyer
        if (deal.buyerId !== user.id) {
            throw new server_1.TRPCError({
                code: 'FORBIDDEN',
                message: 'Only the buyer can release funds',
            });
        }
        // Verify deal is in DELIVERED state
        if (deal.state !== 'DELIVERED') {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: 'Funds can only be released when deal is in DELIVERED state',
            });
        }
        await index_1.paymentService.releaseFunds(deal.id);
        return { success: true };
    }),
    /**
     * Request refund (buyer requests refund before delivery)
     */
    requestRefund: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        dealId: zod_1.z.string().cuid(),
        reason: zod_1.z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const deal = await ctx.prisma.deal.findUnique({
            where: { id: input.dealId },
        });
        if (!deal) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Deal not found',
            });
        }
        // Verify user is the buyer
        if (deal.buyerId !== user.id) {
            throw new server_1.TRPCError({
                code: 'FORBIDDEN',
                message: 'Only the buyer can request a refund',
            });
        }
        // Can only refund if payment is authorized but not released
        if (!['PAYMENT_AUTHORIZED', 'IN_PROGRESS'].includes(deal.state)) {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: 'Refund can only be requested before delivery is accepted',
            });
        }
        await index_1.paymentService.cancelPayment((await index_1.paymentService.getPaymentByDeal(deal.id)).stripePaymentIntentId);
        await ctx.prisma.deal.update({
            where: { id: deal.id },
            data: { state: 'REFUNDED' },
        });
        await ctx.prisma.dealTimeline.create({
            data: {
                dealId: deal.id,
                eventType: 'REFUND_REQUESTED',
                metadata: { reason: input.reason },
            },
        });
        return { success: true };
    }),
    /**
     * Get payment details for a deal
     */
    getPayment: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        dealId: zod_1.z.string().cuid(),
    }))
        .query(async ({ ctx, input }) => {
        const user = ctx.session.user;
        const deal = await ctx.prisma.deal.findUnique({
            where: { id: input.dealId },
        });
        if (!deal) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Deal not found',
            });
        }
        // Verify user is part of the deal
        if (deal.buyerId !== user.id && deal.sellerId !== user.id) {
            throw new server_1.TRPCError({
                code: 'FORBIDDEN',
                message: 'Not authorized to view this payment',
            });
        }
        const payment = await index_1.paymentService.getPaymentByDeal(deal.id);
        if (!payment) {
            return null;
        }
        return {
            id: payment.id,
            amountCents: payment.amountCents,
            currency: payment.currency,
            status: payment.status,
            applicationFeeCents: payment.applicationFeeCents,
            refundedAmountCents: payment.refundedAmountCents,
            createdAt: payment.createdAt,
            capturedAt: payment.capturedAt,
            releasedAt: payment.releasedAt,
        };
    }),
    /**
     * Admin: Get all payments with filters
     */
    listPayments: trpc_1.adminProcedure
        .input(zod_1.z.object({
        limit: zod_1.z.number().min(1).max(100).default(20),
        cursor: zod_1.z.string().optional(),
        status: zod_1.z.string().optional(),
        dealId: zod_1.z.string().optional(),
    }))
        .query(async ({ ctx, input }) => {
        const where = {};
        if (input.status) {
            where.status = input.status;
        }
        if (input.dealId) {
            where.dealId = input.dealId;
        }
        const payments = await ctx.prisma.payment.findMany({
            where,
            take: input.limit + 1,
            cursor: input.cursor ? { id: input.cursor } : undefined,
            orderBy: { createdAt: 'desc' },
            include: {
                deal: {
                    select: {
                        id: true,
                        title: true,
                        state: true,
                        buyer: { select: { id: true, email: true } },
                        seller: { select: { id: true, email: true } },
                    },
                },
            },
        });
        let nextCursor;
        if (payments.length > input.limit) {
            const nextItem = payments.pop();
            nextCursor = nextItem.id;
        }
        return {
            items: payments,
            nextCursor,
        };
    }),
    /**
     * Admin: Manually release funds (for dispute resolution)
     */
    adminReleaseFunds: trpc_1.adminProcedure
        .input(zod_1.z.object({
        dealId: zod_1.z.string().cuid(),
    }))
        .mutation(async ({ ctx, input }) => {
        const deal = await ctx.prisma.deal.findUnique({
            where: { id: input.dealId },
        });
        if (!deal) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Deal not found',
            });
        }
        await index_1.paymentService.releaseFunds(deal.id);
        await ctx.prisma.dealTimeline.create({
            data: {
                dealId: deal.id,
                eventType: 'ADMIN_FUNDS_RELEASED',
                metadata: { adminId: ctx.session.user.id },
            },
        });
        return { success: true };
    }),
    /**
     * Admin: Process dispute refund
     */
    adminDisputeRefund: trpc_1.adminProcedure
        .input(zod_1.z.object({
        dealId: zod_1.z.string().cuid(),
        amountCents: zod_1.z.number().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const deal = await ctx.prisma.deal.findUnique({
            where: { id: input.dealId },
        });
        if (!deal) {
            throw new server_1.TRPCError({
                code: 'NOT_FOUND',
                message: 'Deal not found',
            });
        }
        await index_1.paymentService.disputeRefund(deal.id, input.amountCents);
        await ctx.prisma.dealTimeline.create({
            data: {
                dealId: deal.id,
                eventType: 'ADMIN_DISPUTE_REFUND',
                metadata: { adminId: ctx.session.user.id, amountCents: input.amountCents },
            },
        });
        return { success: true };
    }),
});
//# sourceMappingURL=router.js.map