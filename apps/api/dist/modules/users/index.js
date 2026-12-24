"use strict";
/**
 * Users Module - User profiles, verification, settings
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Users = exports.UserService = void 0;
exports.getVerificationLimits = getVerificationLimits;
const database_1 = require("../../shared/infrastructure/database");
const shared_1 = require("@escrow-pigeon/shared");
// ============================================================================
// Verification Tiers Configuration
// ============================================================================
const VERIFICATION_LIMITS = {
    BASIC: { maxDealAmountCents: 50000, maxMonthlyVolumeCents: 200000 },
    VERIFIED: { maxDealAmountCents: 1000000, maxMonthlyVolumeCents: 5000000 },
    BUSINESS: { maxDealAmountCents: 5000000, maxMonthlyVolumeCents: 50000000 },
};
function getVerificationLimits(tier) {
    return VERIFICATION_LIMITS[tier] || VERIFICATION_LIMITS.BASIC;
}
// ============================================================================
// User Service
// ============================================================================
class UserService {
    static async getProfile(userId) {
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                displayName: true,
                avatarUrl: true,
                verificationTier: true,
                kycStatus: true,
                locale: true,
                timezone: true,
                currency: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user) {
            throw new shared_1.NotFoundError('User', userId);
        }
        return user;
    }
    static async updateProfile(userId, data) {
        const user = await database_1.prisma.user.update({
            where: { id: userId },
            data: {
                displayName: data.displayName?.trim(),
                avatarUrl: data.avatarUrl,
                locale: data.locale,
                timezone: data.timezone,
                currency: data.currency?.toUpperCase(),
            },
            select: {
                id: true,
                email: true,
                displayName: true,
                avatarUrl: true,
                verificationTier: true,
                kycStatus: true,
                locale: true,
                timezone: true,
                currency: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        return user;
    }
    static async getVerificationStatus(userId) {
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId },
            select: { verificationTier: true, kycStatus: true },
        });
        if (!user) {
            throw new shared_1.NotFoundError('User', userId);
        }
        const tiers = ['BASIC', 'VERIFIED', 'BUSINESS'];
        const currentIndex = tiers.indexOf(user.verificationTier);
        const canUpgrade = currentIndex < tiers.length - 1 && user.kycStatus !== 'PENDING';
        return {
            tier: user.verificationTier,
            kycStatus: user.kycStatus,
            canUpgrade,
            limits: getVerificationLimits(user.verificationTier),
        };
    }
    static async startVerification(userId, tier) {
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId },
            select: { verificationTier: true, kycStatus: true },
        });
        if (!user) {
            throw new shared_1.NotFoundError('User', userId);
        }
        if (user.kycStatus === 'PENDING') {
            throw new shared_1.ValidationError('Verification already in progress');
        }
        const tiers = ['BASIC', 'VERIFIED', 'BUSINESS'];
        const currentIndex = tiers.indexOf(user.verificationTier);
        const targetIndex = tiers.indexOf(tier);
        if (targetIndex <= currentIndex) {
            throw new shared_1.ValidationError('Invalid tier upgrade');
        }
        const verification = await database_1.prisma.verificationRequest.create({
            data: {
                userId,
                tier,
                status: 'PENDING',
                documents: [],
            },
        });
        const uploadUrls = [
            `/api/upload/verification/${verification.id}/id-document`,
            `/api/upload/verification/${verification.id}/selfie`,
        ];
        if (tier === 'BUSINESS') {
            uploadUrls.push(`/api/upload/verification/${verification.id}/business-registration`, `/api/upload/verification/${verification.id}/tax-document`);
        }
        return { verificationId: verification.id, uploadUrls };
    }
    static async submitVerificationDocs(userId, verificationId, documents) {
        const verification = await database_1.prisma.verificationRequest.findUnique({
            where: { id: verificationId },
        });
        if (!verification || verification.userId !== userId) {
            throw new shared_1.NotFoundError('Verification request', verificationId);
        }
        if (verification.status !== 'PENDING') {
            throw new shared_1.ValidationError('Verification not in pending state');
        }
        await database_1.prisma.verificationRequest.update({
            where: { id: verificationId },
            data: {
                documents: documents,
                status: 'PENDING',
            },
        });
        return { status: 'submitted' };
    }
    static async getNotificationPreferences(userId) {
        return {
            email: true,
            push: true,
            inApp: true,
            dealUpdates: true,
            paymentUpdates: true,
            disputeUpdates: true,
            marketingEmails: false,
        };
    }
    static async updateNotificationPreferences(userId, preferences) {
        const current = await this.getNotificationPreferences(userId);
        return { ...current, ...preferences };
    }
    static async deleteAccount(userId, password) {
        const user = await database_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user || !user.passwordHash) {
            throw new shared_1.ValidationError('User not found');
        }
        const { verifyPassword } = await import('../auth');
        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
            throw new shared_1.ValidationError('Invalid password');
        }
        await database_1.prisma.user.update({
            where: { id: userId },
            data: {
                deletedAt: new Date(),
                email: `deleted_${userId}@deleted.local`,
                displayName: null,
                avatarUrl: null,
            },
        });
        const { lucia } = await import('../auth');
        await lucia.invalidateUserSessions(userId);
    }
}
exports.UserService = UserService;
// ============================================================================
// Export all
// ============================================================================
exports.Users = {
    UserService,
    getVerificationLimits,
    VERIFICATION_LIMITS,
};
//# sourceMappingURL=index.js.map