/**
 * Deals Router - tRPC procedures for deal management
 */
import { z } from 'zod';
export declare const dealsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    createDeal: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            title: string;
            description: string;
            categoryId: string;
            type: "service" | "asset";
            amountCents: number;
            currency: "USD" | "EUR" | "GBP";
            feePayer: "split" | "buyer" | "seller";
            deliverables: {
                name: string;
                description: string;
                acceptedFileTypes?: string[] | undefined;
                deadlineDays?: number | undefined;
            }[];
            counterpartyEmail: string;
            milestones?: {
                sequence: number;
                title: string;
                amountCents: number;
                dueAt: Date;
                description?: string | undefined;
            }[] | undefined;
            acceptanceWindowDays?: number | undefined;
            autoAcceptEnabled?: boolean | undefined;
            invitationExpiresHours?: number | undefined;
            invitationMessage?: string | undefined;
        };
        output: {
            dealId: string;
            invitationUrl: string;
            expiresAt: Date;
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
    getDealInvitation: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            dealId: string;
            token: string;
        };
        output: import("../deals").DealInvitationView | null;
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
    acceptInvitation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            dealId: string;
            invitationToken: string;
        };
        output: {
            deal: any;
            agreement: any;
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
    declineInvitation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            dealId: string;
            invitationToken: string;
            reason?: string | undefined;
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
    revokeInvitation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            dealId: string;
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
    getDeal: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            dealId: string;
        };
        output: import("../deals").DealDetail | null;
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
    getMyDeals: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            state?: "DRAFT" | "INVITED" | "ACCEPTED" | "PAYMENT_PENDING" | "PAYMENT_AUTHORIZED" | "IN_PROGRESS" | "DELIVERED" | "DISPUTED" | "RESOLVED" | "RELEASED" | "COMPLETED" | "CANCELLED" | "EXPIRED" | "REFUNDED" | undefined;
            role?: "buyer" | "seller" | undefined;
            cursor?: string | undefined;
            limit?: number | undefined;
        };
        output: {
            items: any;
            nextCursor: string | undefined;
            hasMore: boolean;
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
    getDealTimeline: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            dealId: string;
            cursor?: string | undefined;
            limit?: number | undefined;
        };
        output: {
            items: any;
            nextCursor: string | undefined;
            hasMore: boolean;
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
export declare const DealsRouter: {
    readonly dealsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        createDeal: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                title: string;
                description: string;
                categoryId: string;
                type: "service" | "asset";
                amountCents: number;
                currency: "USD" | "EUR" | "GBP";
                feePayer: "split" | "buyer" | "seller";
                deliverables: {
                    name: string;
                    description: string;
                    acceptedFileTypes?: string[] | undefined;
                    deadlineDays?: number | undefined;
                }[];
                counterpartyEmail: string;
                milestones?: {
                    sequence: number;
                    title: string;
                    amountCents: number;
                    dueAt: Date;
                    description?: string | undefined;
                }[] | undefined;
                acceptanceWindowDays?: number | undefined;
                autoAcceptEnabled?: boolean | undefined;
                invitationExpiresHours?: number | undefined;
                invitationMessage?: string | undefined;
            };
            output: {
                dealId: string;
                invitationUrl: string;
                expiresAt: Date;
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
        getDealInvitation: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                dealId: string;
                token: string;
            };
            output: import("../deals").DealInvitationView | null;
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
        acceptInvitation: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                dealId: string;
                invitationToken: string;
            };
            output: {
                deal: any;
                agreement: any;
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
        declineInvitation: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                dealId: string;
                invitationToken: string;
                reason?: string | undefined;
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
        revokeInvitation: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                dealId: string;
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
        getDeal: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                dealId: string;
            };
            output: import("../deals").DealDetail | null;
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
        getMyDeals: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                state?: "DRAFT" | "INVITED" | "ACCEPTED" | "PAYMENT_PENDING" | "PAYMENT_AUTHORIZED" | "IN_PROGRESS" | "DELIVERED" | "DISPUTED" | "RESOLVED" | "RELEASED" | "COMPLETED" | "CANCELLED" | "EXPIRED" | "REFUNDED" | undefined;
                role?: "buyer" | "seller" | undefined;
                cursor?: string | undefined;
                limit?: number | undefined;
            };
            output: {
                items: any;
                nextCursor: string | undefined;
                hasMore: boolean;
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
        getDealTimeline: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                dealId: string;
                cursor?: string | undefined;
                limit?: number | undefined;
            };
            output: {
                items: any;
                nextCursor: string | undefined;
                hasMore: boolean;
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
};
//# sourceMappingURL=router.d.ts.map