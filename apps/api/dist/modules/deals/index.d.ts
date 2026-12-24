/**
 * Deals Module - Core escrow functionality
 * Deal creation, invitation, acceptance, payment, delivery, completion
 */
export interface CreateDealInput {
    title: string;
    description: string;
    categoryId: string;
    type: 'service' | 'asset';
    amountCents: number;
    currency: string;
    feePayer: 'buyer' | 'seller' | 'split';
    deliverables: Array<{
        name: string;
        description: string;
        acceptedFileTypes?: string[];
        deadlineDays?: number;
    }>;
    milestones?: Array<{
        sequence: number;
        title: string;
        description?: string;
        amountCents: number;
        dueAt: Date;
    }>;
    acceptanceWindowDays: number;
    autoAcceptEnabled: boolean;
    invitationExpiresHours: number;
    invitationMessage?: string;
    counterpartyEmail?: string;
}
export interface DealInvitationView {
    dealId: string;
    title: string;
    description: string;
    amountCents: number;
    currency: string;
    type: string;
    creator: {
        id: string;
        displayName?: string;
        verificationTier: string;
    };
    deliverables: any[];
    milestones?: any[];
    acceptanceWindowDays: number;
    expiresAt: Date;
}
export interface DealDetail {
    id: string;
    title: string;
    description: string;
    amountCents: number;
    currency: string;
    state: string;
    role: 'buyer' | 'seller';
    counterparty: {
        id: string;
        displayName?: string;
        avatarUrl?: string;
        verificationTier: string;
    };
    agreement: {
        version: number;
        contentHash: string;
        content: any;
        buyerAccepted: boolean;
        buyerAcceptedAt?: Date;
        sellerAccepted: boolean;
        sellerAcceptedAt?: Date;
    };
    milestones: any[];
    payment?: any;
    evidence: any[];
    timeline: any[];
    dispute?: any;
    createdAt: Date;
    updatedAt: Date;
}
export declare function calculatePlatformFee(amountCents: number, currency: string, categoryId?: string): Promise<number>;
export declare function generateAgreementContent(input: CreateDealInput, buyerId: string, sellerId: string, dealId: string): any;
export declare class DealService {
    static createDeal(buyerId: string, input: CreateDealInput): Promise<{
        dealId: string;
        invitationUrl: string;
        expiresAt: Date;
    }>;
    static getDealInvitation(dealId: string, token: string): Promise<DealInvitationView | null>;
    static acceptInvitation(userId: string, dealId: string, token: string): Promise<{
        deal: any;
        agreement: any;
    }>;
    static declineInvitation(userId: string, dealId: string, token: string, reason?: string): Promise<void>;
    static revokeInvitation(userId: string, dealId: string): Promise<void>;
    static getDeal(userId: string, dealId: string): Promise<DealDetail | null>;
    static getMyDeals(userId: string, options?: {
        state?: string;
        role?: 'buyer' | 'seller';
        cursor?: string;
        limit?: number;
    }): Promise<{
        items: any;
        nextCursor: string | undefined;
        hasMore: boolean;
    }>;
    static getDealTimeline(userId: string, dealId: string, cursor?: string, limit?: number): Promise<{
        items: any;
        nextCursor: string | undefined;
        hasMore: boolean;
    }>;
}
export declare const Deals: {
    readonly DealService: typeof DealService;
};
//# sourceMappingURL=index.d.ts.map