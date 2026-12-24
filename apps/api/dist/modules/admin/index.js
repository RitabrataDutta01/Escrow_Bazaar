"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminService = exports.AdminService = void 0;
const database_1 = require("../../shared/infrastructure/database");
class AdminService {
    /**
     * Get platform statistics
     */
    async getStats() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const [totalUsers, activeUsers, newUsersThisMonth, usersByRole, usersByTier, totalDeals, dealsByState, dealVolume, totalFees, feesThisMonth, feesLastMonth, totalListings, activeListings, listingsByType, totalDisputes, openDisputes, resolvedDisputes, avgResolutionTime,] = await Promise.all([
            database_1.prisma.user.count(),
            database_1.prisma.user.count({ where: { isActive: true } }),
            database_1.prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
            database_1.prisma.user.groupBy({ by: ['role'], _count: true }),
            database_1.prisma.user.groupBy({ by: ['verificationTier'], _count: true }),
            database_1.prisma.deal.count(),
            database_1.prisma.deal.groupBy({ by: ['state'], _count: true }),
            database_1.prisma.deal.aggregate({ _sum: { amountCents: true }, _avg: { amountCents: true } }),
            database_1.prisma.payment.aggregate({ where: { status: 'RELEASED' }, _sum: { applicationFeeCents: true } }),
            database_1.prisma.payment.aggregate({
                where: { status: 'RELEASED', releasedAt: { gte: startOfMonth } },
                _sum: { applicationFeeCents: true },
            }),
            database_1.prisma.payment.aggregate({
                where: { status: 'RELEASED', releasedAt: { gte: startOfLastMonth, lt: startOfMonth } },
                _sum: { applicationFeeCents: true },
            }),
            database_1.prisma.listing.count(),
            database_1.prisma.listing.count({ where: { status: 'ACTIVE' } }),
            database_1.prisma.listing.groupBy({ by: ['type'], _count: true }),
            database_1.prisma.dispute.count(),
            database_1.prisma.dispute.count({ where: { status: { in: ['OPEN', 'UNDER_REVIEW', 'EVIDENCE_REQUIRED', 'ESCALATED'] } } }),
            database_1.prisma.dispute.count({ where: { status: 'RESOLVED' } }),
            database_1.prisma.dispute.aggregate({
                where: { status: 'RESOLVED', resolvedAt: { not: null } },
                _avg: { resolvedAt: true },
            }),
        ]);
        return {
            users: {
                total: totalUsers,
                active: activeUsers,
                newThisMonth: newUsersThisMonth,
                byRole: Object.fromEntries(usersByRole.map(r => [r.role, r._count])),
                byVerificationTier: Object.fromEntries(usersByTier.map(t => [t.verificationTier, t._count])),
            },
            deals: {
                total: totalDeals,
                byState: Object.fromEntries(dealsByState.map(d => [d.state, d._count])),
                totalVolumeCents: dealVolume._sum.amountCents || 0,
                avgDealValueCents: Math.round(dealVolume._avg.amountCents || 0),
            },
            revenue: {
                totalFeesCents: totalFees._sum.applicationFeeCents || 0,
                thisMonth: feesThisMonth._sum.applicationFeeCents || 0,
                lastMonth: feesLastMonth._sum.applicationFeeCents || 0,
            },
            listings: {
                total: totalListings,
                active: activeListings,
                byType: Object.fromEntries(listingsByType.map(l => [l.type, l._count])),
            },
            disputes: {
                total: totalDisputes,
                open: openDisputes,
                resolved: resolvedDisputes,
                avgResolutionTimeHours: 0, // Would calculate from resolvedAt - createdAt
            },
        };
    }
    /**
     * Get all users with filters
     */
    async getUsers(filters) {
        const { role, verificationTier, isActive, search, page = 1, limit = 20 } = filters;
        const where = {
            ...(role && { role }),
            ...(verificationTier && { verificationTier }),
            ...(isActive !== undefined && { isActive }),
            ...(search && {
                OR: [
                    { email: { contains: search, mode: 'insensitive' } },
                    { displayName: { contains: search, mode: 'insensitive' } },
                ],
            }),
        };
        const [items, total] = await Promise.all([
            database_1.prisma.user.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    email: true,
                    displayName: true,
                    role: true,
                    verificationTier: true,
                    isActive: true,
                    createdAt: true,
                    lastLoginAt: true,
                    _count: { select: { dealsAsBuyer: true, dealsAsSeller: true, listings: true, reviews: true } },
                },
            }),
            database_1.prisma.user.count({ where }),
        ]);
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    /**
     * Get user by ID with full details
     */
    async getUserById(userId) {
        return database_1.prisma.user.findUnique({
            where: { id: userId },
            include: {
                stripeAccount: true,
                mfa: true,
                sessions: { orderBy: { createdAt: 'desc' }, take: 10 },
                dealsAsBuyer: { take: 5, orderBy: { createdAt: 'desc' }, include: { seller: { select: { id: true, displayName: true } } } },
                dealsAsSeller: { take: 5, orderBy: { createdAt: 'desc' }, include: { buyer: { select: { id: true, displayName: true } } } },
                listings: { take: 5, orderBy: { createdAt: 'desc' } },
                reviews: { take: 5, orderBy: { createdAt: 'desc' } },
            },
        });
    }
    /**
     * Update user (admin)
     */
    async updateUser(userId, data) {
        return database_1.prisma.user.update({
            where: { id: userId },
            data,
            select: { id: true, email: true, displayName: true, role: true, verificationTier: true, isActive: true },
        });
    }
    /**
     * Ban/suspend user
     */
    async banUser(userId, adminId, reason) {
        const user = await database_1.prisma.user.update({
            where: { id: userId },
            data: { isActive: false, bannedAt: new Date(), banReason: reason },
        });
        // Revoke all sessions
        await database_1.prisma.session.deleteMany({ where: { userId } });
        // Log admin action
        await database_1.prisma.adminAction.create({
            data: {
                adminId,
                action: 'USER_BANNED',
                targetId: userId,
                targetType: 'USER',
                reason,
            },
        });
        return user;
    }
    /**
     * Unban user
     */
    async unbanUser(userId, adminId) {
        const user = await database_1.prisma.user.update({
            where: { id: userId },
            data: { isActive: true, bannedAt: null, banReason: null },
        });
        await database_1.prisma.adminAction.create({
            data: {
                adminId,
                action: 'USER_UNBANNED',
                targetId: userId,
                targetType: 'USER',
                reason: 'Admin unbanned user',
            },
        });
        return user;
    }
    /**
     * Get admin actions log
     */
    async getAdminActions(page = 1, limit = 50) {
        const [items, total] = await Promise.all([
            database_1.prisma.adminAction.findMany({
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                include: { admin: { select: { id: true, email: true, displayName: true } } },
            }),
            database_1.prisma.adminAction.count(),
        ]);
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    /**
     * Get fee rules
     */
    async getFeeRules() {
        return database_1.prisma.feeRule.findMany({ orderBy: { createdAt: 'desc' } });
    }
    /**
     * Create fee rule
     */
    async createFeeRule(data) {
        return database_1.prisma.feeRule.create({ data });
    }
    /**
     * Update fee rule
     */
    async updateFeeRule(id, data) {
        return database_1.prisma.feeRule.update({ where: { id }, data });
    }
    /**
     * Delete fee rule
     */
    async deleteFeeRule(id) {
        return database_1.prisma.feeRule.delete({ where: { id } });
    }
    /**
     * Get payout schedule
     */
    async getPayoutSchedule() {
        return database_1.prisma.payoutSchedule.findMany({
            include: { stripeAccount: { include: { user: { select: { id: true, email: true, displayName: true } } } } },
            orderBy: { scheduledAt: 'asc' },
        });
    }
    /**
     * Trigger manual payout
     */
    async triggerPayout(stripeAccountId, adminId) {
        // Would integrate with Stripe Connect payouts
        await database_1.prisma.adminAction.create({
            data: {
                adminId,
                action: 'MANUAL_PAYOUT',
                targetId: stripeAccountId,
                targetType: 'STRIPE_ACCOUNT',
                reason: 'Manual payout triggered by admin',
            },
        });
        return { success: true };
    }
}
exports.AdminService = AdminService;
exports.adminService = new AdminService();
//# sourceMappingURL=index.js.map