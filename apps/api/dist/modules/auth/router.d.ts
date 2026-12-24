/**
 * Auth Router - tRPC procedures for authentication
 */
import { z } from 'zod';
export declare const authRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    register: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            email: string;
            password: string;
            displayName?: string | undefined;
        };
        output: {
            user: import("../auth").AuthUser;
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
    login: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            email: string;
            password: string;
            mfaCode?: string | undefined;
        };
        output: {
            user: import("../auth").AuthUser;
            session: any;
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
    logout: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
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
    resetPassword: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            token: string;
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
export declare const AuthRouter: {
    readonly authRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        register: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email: string;
                password: string;
                displayName?: string | undefined;
            };
            output: {
                user: import("../auth").AuthUser;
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
        login: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email: string;
                password: string;
                mfaCode?: string | undefined;
            };
            output: {
                user: import("../auth").AuthUser;
                session: any;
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
        logout: import("@trpc/server").TRPCMutationProcedure<{
            input: void;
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
        resetPassword: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                token: string;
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