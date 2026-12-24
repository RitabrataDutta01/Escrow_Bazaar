/**
 * Users Module - User profiles, verification, settings
 */
export interface UserProfile {
    id: string;
    email: string;
    displayName?: string;
    avatarUrl?: string;
    verificationTier: string;
    kycStatus: string;
    locale: string;
    timezone: string;
    currency: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface VerificationStatus {
    tier: string;
    kycStatus: string;
    canUpgrade: boolean;
    limits: {
        maxDealAmountCents: number;
        maxMonthlyVolumeCents: number;
    };
}
export interface NotificationPreferences {
    email: boolean;
    push: boolean;
    inApp: boolean;
    dealUpdates: boolean;
    paymentUpdates: boolean;
    disputeUpdates: boolean;
    marketingEmails: boolean;
}
export declare function getVerificationLimits(tier: string): {
    readonly maxDealAmountCents: 50000;
    readonly maxMonthlyVolumeCents: 200000;
} | {
    readonly maxDealAmountCents: 1000000;
    readonly maxMonthlyVolumeCents: 5000000;
} | {
    readonly maxDealAmountCents: 5000000;
    readonly maxMonthlyVolumeCents: 50000000;
};
export declare class UserService {
    static getProfile(userId: string): Promise<UserProfile>;
    static updateProfile(userId: string, data: {
        displayName?: string;
        avatarUrl?: string;
        locale?: string;
        timezone?: string;
        currency?: string;
    }): Promise<UserProfile>;
    static getVerificationStatus(userId: string): Promise<VerificationStatus>;
    static startVerification(userId: string, tier: 'VERIFIED' | 'BUSINESS'): Promise<{
        verificationId: string;
        uploadUrls: string[];
    }>;
    static submitVerificationDocs(userId: string, verificationId: string, documents: Array<{
        type: string;
        url: string;
        name: string;
        size: number;
        mimeType: string;
    }>): Promise<{
        status: string;
    }>;
    static getNotificationPreferences(userId: string): Promise<NotificationPreferences>;
    static updateNotificationPreferences(userId: string, preferences: Partial<NotificationPreferences>): Promise<NotificationPreferences>;
    static deleteAccount(userId: string, password: string): Promise<void>;
}
export declare const Users: {
    readonly UserService: typeof UserService;
    readonly getVerificationLimits: typeof getVerificationLimits;
    readonly VERIFICATION_LIMITS: {
        readonly BASIC: {
            readonly maxDealAmountCents: 50000;
            readonly maxMonthlyVolumeCents: 200000;
        };
        readonly VERIFIED: {
            readonly maxDealAmountCents: 1000000;
            readonly maxMonthlyVolumeCents: 5000000;
        };
        readonly BUSINESS: {
            readonly maxDealAmountCents: 5000000;
            readonly maxMonthlyVolumeCents: 50000000;
        };
    };
};
//# sourceMappingURL=index.d.ts.map