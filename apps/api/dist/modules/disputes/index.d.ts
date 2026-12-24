import { DisputeStatus, DisputeResolution } from '@escrow-pigeon/api/generated/prisma';
/**
 * DisputesService - Handles dispute creation, evidence, resolution, and management
 *
 * Importers: disputes router, deals module (when dispute affects deal state)
 * Affected API: tRPC procedures for dispute CRUD, evidence, messages, resolution
 * Data schemas: Prisma models (Dispute, DisputeEvidence, DisputeMessage, Deal, DealTimeline), Zod validation
 */
export interface DisputeFilters {
    status?: DisputeStatus;
    dealId?: string;
    raisedById?: string;
    assignedToId?: string;
    page?: number;
    limit?: number;
}
export interface PaginatedDisputes {
    items: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class DisputesService {
    /**
     * Create a new dispute
     */
    createDispute(params: {
        dealId: string;
        raisedById: string;
        reason: string;
        description?: string;
        evidence?: string[];
    }): Promise<any>;
    /**
     * Get dispute by ID
     */
    getDispute(id: string): Promise<any>;
    /**
     * Get disputes with filters
     */
    getDisputes(filters: DisputeFilters): Promise<PaginatedDisputes>;
    /**
     * Add evidence to dispute
     */
    addEvidence(params: {
        disputeId: string;
        submittedById: string;
        type: 'DOCUMENT' | 'SCREENSHOT' | 'MESSAGE' | 'FILE' | 'OTHER';
        content?: string;
        fileUrl?: string;
        fileName?: string;
        fileSize?: number;
        mimeType?: string;
    }): Promise<any>;
    /**
     * Add message to dispute
     */
    addMessage(params: {
        disputeId: string;
        senderId: string;
        content: string;
    }): Promise<any>;
    /**
     * Assign dispute to reviewer (admin)
     */
    assignReviewer(disputeId: string, reviewerId: string): Promise<any>;
    /**
     * Resolve dispute (reviewer/admin)
     */
    resolveDispute(params: {
        disputeId: string;
        resolverId: string;
        resolution: DisputeResolution;
        resolutionNotes?: string;
        refundAmountCents?: number;
        releaseAmountCents?: number;
    }): Promise<any>;
    /**
     * Escalate dispute (request admin intervention)
     */
    escalateDispute(disputeId: string, userId: string, reason: string): Promise<any>;
    /**
     * Get dispute stats (admin)
     */
    getStats(): Promise<{
        total: any;
        open: any;
        underReview: any;
        resolved: any;
        escalated: any;
        resolutions: any;
    }>;
}
export declare const disputesService: DisputesService;
//# sourceMappingURL=index.d.ts.map