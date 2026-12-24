/**
 * tRPC Middleware
 * Auth, rate limiting, logging, error handling
 */
export declare const authMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, any, unknown>;
export declare const adminMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, any, unknown>;
export declare const rateLimitMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, object, unknown>;
export declare const loggingMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, object, unknown>;
export declare const errorHandlingMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, object, unknown>;
export declare const publicProcedure: import("@trpc/server").TRPCProcedureBuilder<any, object, {}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
    data: {
        zodError: import("zod/v4/core").$ZodFlattenedError<unknown, string> | null;
        code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
        httpStatus: number;
        path?: string;
        stack?: string;
    };
    message: string;
    code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
}>;
export declare const protectedProcedure: import("@trpc/server").TRPCProcedureBuilder<any, object, {}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
    data: {
        zodError: import("zod/v4/core").$ZodFlattenedError<unknown, string> | null;
        code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
        httpStatus: number;
        path?: string;
        stack?: string;
    };
    message: string;
    code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
}>;
export declare const adminProcedure: import("@trpc/server").TRPCProcedureBuilder<any, object, {} & {
    [key: string]: any;
}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
    data: {
        zodError: import("zod/v4/core").$ZodFlattenedError<unknown, string> | null;
        code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
        httpStatus: number;
        path?: string;
        stack?: string;
    };
    message: string;
    code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
}>;
export declare const router: import("@trpc/server").TRPCRouterBuilder<{
    ctx: any;
    meta: object;
    errorShape: {
        data: {
            zodError: import("zod/v4/core").$ZodFlattenedError<unknown, string> | null;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: true;
}>;
export declare const mergeRouters: <TRouters extends import("@trpc/server").AnyRouter[]>(...routerList: TRouters) => import("@trpc/server").TRPCMergeRouters<TRouters>;
export declare const Middleware: {
    readonly authMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, any, unknown>;
    readonly adminMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, any, unknown>;
    readonly rateLimitMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, object, unknown>;
    readonly loggingMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, object, unknown>;
    readonly errorHandlingMiddleware: import("@trpc/server").TRPCMiddlewareBuilder<any, object, object, unknown>;
};
export declare const Procedures: {
    readonly publicProcedure: import("@trpc/server").TRPCProcedureBuilder<any, object, {}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
        data: {
            zodError: import("zod/v4/core").$ZodFlattenedError<unknown, string> | null;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    }>;
    readonly protectedProcedure: import("@trpc/server").TRPCProcedureBuilder<any, object, {}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
        data: {
            zodError: import("zod/v4/core").$ZodFlattenedError<unknown, string> | null;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    }>;
    readonly adminProcedure: import("@trpc/server").TRPCProcedureBuilder<any, object, {} & {
        [key: string]: any;
    }, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
        data: {
            zodError: import("zod/v4/core").$ZodFlattenedError<unknown, string> | null;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    }>;
};
//# sourceMappingURL=middleware.d.ts.map