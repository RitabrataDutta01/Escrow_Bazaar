/**
 * Users Router - tRPC procedures for user profiles, verification, settings
 */
import { z } from 'zod';
export declare const userRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getProfile: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: import("../users").UserProfile;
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
    updateProfile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            displayName?: string | undefined;
            avatarUrl?: string | undefined;
            locale?: string | undefined;
            timezone?: string | undefined;
            currency?: string | undefined;
        };
        output: import("../users").UserProfile;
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
    getVerificationStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: import("../users").VerificationStatus;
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
    startVerification: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tier: "VERIFIED" | "BUSINESS";
        };
        output: {
            verificationId: string;
            uploadUrls: string[];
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
    submitVerificationDocs: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            verificationId: string;
            documents: {
                type: string;
                url: string;
                name: string;
                size: number;
                mimeType: string;
            }[];
        };
        output: {
            status: string;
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
    getNotificationPreferences: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: import("../users").NotificationPreferences;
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
    updateNotificationPreferences: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            email?: boolean | undefined;
            push?: boolean | undefined;
            inApp?: boolean | undefined;
            dealUpdates?: boolean | undefined;
            paymentUpdates?: boolean | undefined;
            disputeUpdates?: boolean | undefined;
            marketingEmails?: boolean | undefined;
        };
        output: import("../users").NotificationPreferences;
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
    deleteAccount: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            password: string;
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
    getVerificationLimits: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            readonly maxDealAmountCents: 50000;
            readonly maxMonthlyVolumeCents: 200000;
        } | {
            readonly maxDealAmountCents: 1000000;
            readonly maxMonthlyVolumeCents: 5000000;
        } | {
            readonly maxDealAmountCents: 5000000;
            readonly maxMonthlyVolumeCents: 50000000;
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
export declare const UserRouter: {
    readonly userRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        getProfile: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: import("../users").UserProfile;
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
        updateProfile: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                displayName?: string | undefined;
                avatarUrl?: string | undefined;
                locale?: string | undefined;
                timezone?: string | undefined;
                currency?: string | undefined;
            };
            output: import("../users").UserProfile;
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
        getVerificationStatus: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: import("../users").VerificationStatus;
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
        startVerification: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tier: "VERIFIED" | "BUSINESS";
            };
            output: {
                verificationId: string;
                uploadUrls: string[];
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
        submitVerificationDocs: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                verificationId: string;
                documents: {
                    type: string;
                    url: string;
                    name: string;
                    size: number;
                    mimeType: string;
                }[];
            };
            output: {
                status: string;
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
        getNotificationPreferences: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: import("../users").NotificationPreferences;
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
        updateNotificationPreferences: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email?: boolean | undefined;
                push?: boolean | undefined;
                inApp?: boolean | undefined;
                dealUpdates?: boolean | undefined;
                paymentUpdates?: boolean | undefined;
                disputeUpdates?: boolean | undefined;
                marketingEmails?: boolean | undefined;
            };
            output: import("../users").NotificationPreferences;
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
        deleteAccount: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                password: string;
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
        getVerificationLimits: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                readonly maxDealAmountCents: 50000;
                readonly maxMonthlyVolumeCents: 200000;
            } | {
                readonly maxDealAmountCents: 1000000;
                readonly maxMonthlyVolumeCents: 5000000;
            } | {
                readonly maxDealAmountCents: 5000000;
                readonly maxMonthlyVolumeCents: 50000000;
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