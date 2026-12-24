import { z } from 'zod';
/**
 * disputesRouter - tRPC procedures for dispute management
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC procedures for dispute CRUD, evidence, messages, escalation, resolution (protected + admin)
 * Data schemas: Zod input validation, Prisma models (Dispute, DisputeEvidence, DisputeMessage, Deal), DisputeStatus enum
 */
export declare const disputesRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: any;
    meta: object;
    errorShape: {
        data: {
            zodError: z.core.$ZodFlattenedError<unknown, string> | null;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: true;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    /**
     * Create a new dispute
     */
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            dealId: string;
            reason: string;
            description?: string | undefined;
            evidence?: string[] | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get dispute by ID
     */
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get my disputes
     */
    getMyDisputes: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            status?: any;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: import("./index").PaginatedDisputes;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Add evidence to dispute
     */
    addEvidence: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            disputeId: string;
            type: "DOCUMENT" | "SCREENSHOT" | "MESSAGE" | "FILE" | "OTHER";
            content?: string | undefined;
            fileUrl?: string | undefined;
            fileName?: string | undefined;
            fileSize?: number | undefined;
            mimeType?: string | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Add message to dispute
     */
    addMessage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            disputeId: string;
            content: string;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Escalate dispute
     */
    escalate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            disputeId: string;
            reason: string;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get all disputes (admin)
     */
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            status?: any;
            dealId?: string | undefined;
            raisedById?: string | undefined;
            assignedToId?: string | undefined;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: import("./index").PaginatedDisputes;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Assign dispute to reviewer (admin)
     */
    assignReviewer: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            disputeId: string;
            reviewerId: string;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Resolve dispute (reviewer/admin)
     */
    resolve: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            disputeId: string;
            resolution: any;
            resolutionNotes?: string | undefined;
            refundAmountCents?: number | undefined;
            releaseAmountCents?: number | undefined;
        };
        output: any;
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get dispute statistics (admin)
     */
    getStats: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            total: any;
            open: any;
            underReview: any;
            resolved: any;
            escalated: any;
            resolutions: any;
        };
        meta: object;
        errorShape: {
            data: {
                zodError: z.core.$ZodFlattenedError<unknown, string> | null;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
}>>;
//# sourceMappingURL=router.d.ts.map