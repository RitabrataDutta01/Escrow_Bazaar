import { UserRole } from '@escrow-pigeon/api/generated/prisma';
/**
 * AdminService - Handles platform administration, user management, analytics, fee rules
 *
 * Importers: admin router
 * Affected API: tRPC admin procedures for user management, stats, fee rules, payouts
 * Data schemas: Prisma models (User, Deal, Payment, Listing, Dispute, FeeRule, AdminAction, PayoutSchedule)
 */
export interface AdminFilters {
    role?: UserRole;
    verificationTier?: string;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
}
export interface PaginatedUsers {
    items: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export interface PlatformStats {
    users: {
        total: number;
        active: number;
        newThisMonth: number;
        byRole: Record<string, number>;
        byVerificationTier: Record<string, number>;
    };
    deals: {
        total: number;
        byState: Record<string, number>;
        totalVolumeCents: number;
        avgDealValueCents: number;
    };
    revenue: {
        totalFeesCents: number;
        thisMonth: number;
        lastMonth: number;
    };
    listings: {
        total: number;
        active: number;
        byType: Record<string, number>;
    };
    disputes: {
        total: number;
        open: number;
        resolved: number;
        avgResolutionTimeHours: number;
    };
}
export declare class AdminService {
    /**
     * Get platform statistics
     */
    getStats(): Promise<PlatformStats>;
    /**
     * Get all users with filters
     */
    getUsers(filters: AdminFilters): Promise<PaginatedUsers>;
    /**
     * Get user by ID with full details
     */
    getUserById(userId: string): Promise<any>;
    /**
     * Update user (admin)
     */
    updateUser(userId: string, data: {
        role?: UserRole;
        verificationTier?: string;
        isActive?: boolean;
        displayName?: string;
    }): Promise<any>;
    /**
     * Ban/suspend user
     */
    banUser(userId: string, adminId: string, reason: string): Promise<any>;
    /**
     * Unban user
     */
    unbanUser(userId: string, adminId: string): Promise<any>;
    /**
     * Get admin actions log
     */
    getAdminActions(page?: number, limit?: number): Promise<{
        items: any;
        total: any;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    /**
     * Get fee rules
     */
    getFeeRules(): Promise<any>;
    /**
     * Create fee rule
     */
    createFeeRule(data: {
        name: string;
        type: 'PERCENTAGE' | 'FIXED';
        value: number;
        currency: string;
        minAmountCents?: number;
        maxAmountCents?: number;
        appliesTo: string[];
        priority: number;
    }): Promise<any>;
    /**
     * Update fee rule
     */
    updateFeeRule(id: string, data: Partial<{
        name: string;
        type: 'PERCENTAGE' | 'FIXED';
        value: number;
        currency: string;
        minAmountCents: number;
        maxAmountCents: number;
        appliesTo: string[];
        priority: number;
        isActive: boolean;
    }>): Promise<any>;
    /**
     * Delete fee rule
     */
    deleteFeeRule(id: string): Promise<any>;
    /**
     * Get payout schedule
     */
    getPayoutSchedule(): Promise<any>;
    /**
     * Trigger manual payout
     */
    triggerPayout(stripeAccountId: string, adminId: string): Promise<{
        success: boolean;
    }>;
}
export declare const adminService: AdminService;
//# sourceMappingURL=index.d.ts.map