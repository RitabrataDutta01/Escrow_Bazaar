/**
 * Shared Kernel - Application Errors
 * Structured error handling with proper serialization
 */
export declare abstract class AppError extends Error {
    readonly code: string;
    readonly statusCode: number;
    readonly context?: Record<string, unknown>;
    readonly path?: string[];
    constructor(code: string, message: string, statusCode: number, context?: Record<string, unknown>, path?: string[]);
    toJSON(): Record<string, unknown>;
}
export declare class ValidationError extends AppError {
    constructor(message: string, context?: Record<string, unknown>, path?: string[]);
}
export declare class NotFoundError extends AppError {
    constructor(resource: string, id: string);
}
export declare class UnauthorizedError extends AppError {
    constructor(message?: string, context?: Record<string, unknown>);
}
export declare class ForbiddenError extends AppError {
    constructor(message?: string, context?: Record<string, unknown>);
}
export declare class ConflictError extends AppError {
    constructor(message: string, context?: Record<string, unknown>);
}
export declare class IdempotencyConflictError extends AppError {
    constructor(key: string);
}
export declare class RateLimitedError extends AppError {
    constructor(retryAfter?: number);
}
export declare class PaymentRequiredError extends AppError {
    constructor(message?: string, context?: Record<string, unknown>);
}
export declare class ProviderError extends AppError {
    constructor(provider: string, originalError: Error);
}
export declare class InternalError extends AppError {
    constructor(message?: string, context?: Record<string, unknown>);
}
export declare class ErrorFactory {
    static validation(message: string, context?: Record<string, unknown>, path?: string[]): ValidationError;
    static notFound(resource: string, id: string): NotFoundError;
    static unauthorized(message?: string, context?: Record<string, unknown>): UnauthorizedError;
    static forbidden(message?: string, context?: Record<string, unknown>): ForbiddenError;
    static conflict(message: string, context?: Record<string, unknown>): ConflictError;
    static idempotencyConflict(key: string): IdempotencyConflictError;
    static rateLimited(retryAfter?: number): RateLimitedError;
    static paymentRequired(message?: string, context?: Record<string, unknown>): PaymentRequiredError;
    static provider(provider: string, error: Error): ProviderError;
    static internal(message?: string, context?: Record<string, unknown>): InternalError;
}
export type Result<T, E extends AppError = AppError> = {
    ok: true;
    value: T;
} | {
    ok: false;
    error: E;
};
export declare const Result: {
    ok<T>(value: T): Result<T, never>;
    err<E extends AppError>(error: E): Result<never, E>;
    isOk<T, E extends AppError>(result: Result<T, E>): result is {
        ok: true;
        value: T;
    };
    isErr<T, E extends AppError>(result: Result<T, E>): result is {
        ok: false;
        error: E;
    };
};
export declare const Errors: {
    readonly AppError: typeof AppError;
    readonly ValidationError: typeof ValidationError;
    readonly NotFoundError: typeof NotFoundError;
    readonly UnauthorizedError: typeof UnauthorizedError;
    readonly ForbiddenError: typeof ForbiddenError;
    readonly ConflictError: typeof ConflictError;
    readonly IdempotencyConflictError: typeof IdempotencyConflictError;
    readonly RateLimitedError: typeof RateLimitedError;
    readonly PaymentRequiredError: typeof PaymentRequiredError;
    readonly ProviderError: typeof ProviderError;
    readonly InternalError: typeof InternalError;
    readonly ErrorFactory: typeof ErrorFactory;
    readonly Result: {
        ok<T>(value: T): Result<T, never>;
        err<E extends AppError>(error: E): Result<never, E>;
        isOk<T, E extends AppError>(result: Result<T, E>): result is {
            ok: true;
            value: T;
        };
        isErr<T, E extends AppError>(result: Result<T, E>): result is {
            ok: false;
            error: E;
        };
    };
};
//# sourceMappingURL=index.d.ts.map