/**
 * Root tRPC Router
 * Combines all module routers
 */
export declare const appRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: any;
    meta: object;
    errorShape: {
        data: {
            zodError: import("zod").typeToFlattenedError<any, string> | null;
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
    auth: import("@trpc/server").TRPCBuiltRouter<{
        ctx: any;
        meta: object;
        errorShape: {
            data: {
                zodError: import("zod").typeToFlattenedError<any, string> | null;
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
        register: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email: string;
                password: string;
                displayName?: string | undefined;
            };
            output: {
                user: import("../../modules/auth").AuthUser;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        login: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email: string;
                password: string;
                mfaCode?: string | undefined;
            };
            output: {
                user: import("../../modules/auth").AuthUser;
                session: any;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        logout: import("@trpc/server").TRPCMutationProcedure<{
            input: void;
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        verifyEmail: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                token: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        requestPasswordReset: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        resetPassword: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                password: string;
                token: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        enableMFA: import("@trpc/server").TRPCMutationProcedure<{
            input: void;
            output: {
                secret: string;
                qrCode: string;
                recoveryCodes: string[];
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        verifyMFA: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                code: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        disableMFA: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                password: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
                    code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                    httpStatus: number;
                    path?: string;
                    stack?: string;
                };
                message: string;
                code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
            };
        }>;
        getSession: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                user: null;
                session: null;
            } | {
                user: {
                    id: string;
                    email: any;
                    emailVerified: any;
                    verificationTier: any;
                    mfaEnabled: any;
                };
                session: {
                    id: string;
                    userId: string;
                    expiresAt: Date;
                };
            };
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
    user: import("@trpc/server").TRPCBuiltRouter<{
        ctx: any;
        meta: object;
        errorShape: {
            data: {
                zodError: import("zod").typeToFlattenedError<any, string> | null;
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
            output: import("../../modules/users").UserProfile;
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                currency?: string | undefined;
                displayName?: string | undefined;
                avatarUrl?: string | undefined;
                locale?: string | undefined;
                timezone?: string | undefined;
            };
            output: import("../../modules/users").UserProfile;
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
            output: import("../../modules/users").VerificationStatus;
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
            output: import("../../modules/users").NotificationPreferences;
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                push?: boolean | undefined;
                email?: boolean | undefined;
                inApp?: boolean | undefined;
                dealUpdates?: boolean | undefined;
                paymentUpdates?: boolean | undefined;
                disputeUpdates?: boolean | undefined;
                marketingEmails?: boolean | undefined;
            };
            output: import("../../modules/users").NotificationPreferences;
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
    deals: import("@trpc/server").TRPCBuiltRouter<{
        ctx: any;
        meta: object;
        errorShape: {
            data: {
                zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                type: "service" | "asset";
                currency: "USD" | "EUR" | "GBP";
                title: string;
                description: string;
                categoryId: string;
                amountCents: number;
                feePayer: "split" | "buyer" | "seller";
                deliverables: {
                    description: string;
                    name: string;
                    acceptedFileTypes?: string[] | undefined;
                    deadlineDays?: number | undefined;
                }[];
                counterpartyEmail: string;
                milestones?: {
                    title: string;
                    amountCents: number;
                    sequence: number;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                token: string;
                dealId: string;
            };
            output: import("../../modules/deals").DealInvitationView | null;
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
            output: import("../../modules/deals").DealDetail | null;
            meta: object;
            errorShape: {
                data: {
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
                    zodError: import("zod").typeToFlattenedError<any, string> | null;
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
    payments: any;
    marketplace: any;
    disputes: any;
    admin: any;
    notifications: any;
}>>;
export type AppRouter = typeof appRouter;
//# sourceMappingURL=router.d.ts.map