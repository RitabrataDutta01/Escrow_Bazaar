"use strict";
/**
 * tRPC Middleware
 * Auth, rate limiting, logging, error handling
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Procedures = exports.Middleware = exports.mergeRouters = exports.router = exports.adminProcedure = exports.protectedProcedure = exports.publicProcedure = exports.errorHandlingMiddleware = exports.loggingMiddleware = exports.rateLimitMiddleware = exports.adminMiddleware = exports.authMiddleware = void 0;
const server_1 = require("@trpc/server");
const superjson_1 = __importDefault(require("superjson"));
const zod_1 = require("zod");
const context_1 = require("./context");
// ============================================================================
// tRPC Initialization
// ============================================================================
const t = server_1.initTRPC.context().create({
    transformer: superjson_1.default,
    errorFormatter: ({ shape, error }) => ({
        ...shape,
        data: {
            ...shape.data,
            zodError: error.cause instanceof zod_1.ZodError ? error.cause.flatten() : null,
        },
    }),
});
// ============================================================================
// Middleware
// ============================================================================
// Auth middleware
exports.authMiddleware = t.middleware(async ({ ctx, next }) => {
    const user = (0, context_1.requireAuth)(ctx);
    const session = (0, context_1.requireSession)(ctx);
    return next({ ctx: { ...ctx, user, session } });
});
// Admin middleware
exports.adminMiddleware = t.middleware(async ({ ctx, next }) => {
    const user = (0, context_1.requireAuth)(ctx);
    if (user.verificationTier !== 'BUSINESS') {
        throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
    }
    return next({ ctx: { ...ctx, user } });
});
// Rate limiting middleware (placeholder - real implementation uses Fastify rate limit)
exports.rateLimitMiddleware = t.middleware(async ({ ctx, next }) => {
    return next();
});
// Logging middleware
exports.loggingMiddleware = t.middleware(async ({ path, type, next, ctx }) => {
    const start = Date.now();
    const reqId = ctx.reqId;
    console.log(`[${reqId}] ${type.toUpperCase()} ${path} - START`);
    try {
        const result = await next();
        const duration = Date.now() - start;
        console.log(`[${reqId}] ${type.toUpperCase()} ${path} - ${duration}ms`);
        return result;
    }
    catch (error) {
        const duration = Date.now() - start;
        console.error(`[${reqId}] ${type.toUpperCase()} ${path} - ${duration}ms - ERROR:`, error);
        throw error;
    }
});
// Error handling middleware
exports.errorHandlingMiddleware = t.middleware(async ({ next }) => {
    try {
        return await next();
    }
    catch (error) {
        if (error instanceof server_1.TRPCError)
            throw error;
        console.error('Unexpected tRPC error:', error);
        if (error instanceof zod_1.ZodError) {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: 'Validation error',
                cause: error,
            });
        }
        throw new server_1.TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error',
        });
    }
});
// ============================================================================
// Procedures
// ============================================================================
exports.publicProcedure = t.procedure.use(exports.errorHandlingMiddleware).use(exports.loggingMiddleware);
exports.protectedProcedure = exports.publicProcedure.use(exports.authMiddleware).use(exports.rateLimitMiddleware);
exports.adminProcedure = exports.protectedProcedure.use(exports.adminMiddleware);
// ============================================================================
// Router Helpers
// ============================================================================
exports.router = t.router;
exports.mergeRouters = t.mergeRouters;
// ============================================================================
// Export all
// ============================================================================
exports.Middleware = {
    authMiddleware: exports.authMiddleware,
    adminMiddleware: exports.adminMiddleware,
    rateLimitMiddleware: exports.rateLimitMiddleware,
    loggingMiddleware: exports.loggingMiddleware,
    errorHandlingMiddleware: exports.errorHandlingMiddleware,
};
exports.Procedures = {
    publicProcedure: exports.publicProcedure,
    protectedProcedure: exports.protectedProcedure,
    adminProcedure: exports.adminProcedure,
};
//# sourceMappingURL=middleware.js.map