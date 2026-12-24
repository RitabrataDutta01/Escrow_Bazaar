import { z } from 'zod';
/**
 * adminRouter - tRPC procedures for platform administration
 *
 * Importers: root API router (apps/api/src/shared/api/router.ts)
 * Affected API: tRPC admin procedures for user management, stats, fee rules, payouts, admin actions log
 * Data schemas: Zod input validation, Prisma models (User, Deal, Payment, Listing, Dispute, FeeRule, AdminAction, PayoutSchedule), UserRole enum
 */
export declare const adminRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Get platform statistics
     */
    getStats: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: import("./index").PlatformStats;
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
     * Get all users with filters
     */
    getUsers: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            role?: any;
            verificationTier?: string | undefined;
            isActive?: boolean | undefined;
            search?: string | undefined;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: import("./index").PaginatedUsers;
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
     * Get user by ID with full details
     */
    getUserById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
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
     * Update user
     */
    updateUser: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            role?: any;
            verificationTier?: string | undefined;
            isActive?: boolean | undefined;
            displayName?: string | undefined;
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
     * Ban user
     */
    banUser: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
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
     * Unban user
     */
    unbanUser: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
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
     * Get admin actions log
     */
    getAdminActions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: {
            items: any;
            total: any;
            page: number;
            limit: number;
            totalPages: number;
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
    /**
     * Get fee rules
     */
    getFeeRules: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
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
     * Create fee rule
     */
    createFeeRule: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            type: "PERCENTAGE" | "FIXED";
            value: number;
            currency?: string | undefined;
            minAmountCents?: number | undefined;
            maxAmountCents?: number | undefined;
            appliesTo?: string[] | undefined;
            priority?: number | undefined;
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
     * Update fee rule
     */
    updateFeeRule: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | undefined;
            type?: "PERCENTAGE" | "FIXED" | undefined;
            value?: number | undefined;
            currency?: string | undefined;
            minAmountCents?: number | undefined;
            maxAmountCents?: number | undefined;
            appliesTo?: string[] | undefined;
            priority?: number | undefined;
            isActive?: boolean | undefined;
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
     * Delete fee rule
     */
    deleteFeeRule: import("@trpc/server").TRPCMutationProcedure<{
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
     * Get payout schedule
     */
    getPayoutSchedule: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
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
     * Trigger manual payout
     */
    triggerPayout: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            stripeAccountId: string;
        };
        output: {
            success: boolean;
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