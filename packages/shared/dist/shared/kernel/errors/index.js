"use strict";
/**
 * Shared Kernel - Application Errors
 * Structured error handling with proper serialization
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Errors = exports.Result = exports.ErrorFactory = exports.InternalError = exports.ProviderError = exports.PaymentRequiredError = exports.RateLimitedError = exports.IdempotencyConflictError = exports.ConflictError = exports.ForbiddenError = exports.UnauthorizedError = exports.NotFoundError = exports.ValidationError = exports.AppError = void 0;
// ============================================================================
// Base Application Error
// ============================================================================
class AppError extends Error {
    code;
    statusCode;
    context;
    path;
    constructor(code, message, statusCode, context, path) {
        super(message);
        this.name = this.constructor.name;
        this.code = code;
        this.statusCode = statusCode;
        this.context = context;
        this.path = path;
        Error.captureStackTrace(this, this.constructor);
    }
    toJSON() {
        return {
            code: this.code,
            message: this.message,
            statusCode: this.statusCode,
            context: this.context,
            path: this.path,
        };
    }
}
exports.AppError = AppError;
// ============================================================================
// Specific Error Types
// ============================================================================
class ValidationError extends AppError {
    constructor(message, context, path) {
        super('VALIDATION_ERROR', message, 400, context, path);
    }
}
exports.ValidationError = ValidationError;
class NotFoundError extends AppError {
    constructor(resource, id) {
        super('NOT_FOUND', `${resource} with id ${id} not found`, 404, { resource, id });
    }
}
exports.NotFoundError = NotFoundError;
class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized', context) {
        super('UNAUTHORIZED', message, 401, context);
    }
}
exports.UnauthorizedError = UnauthorizedError;
class ForbiddenError extends AppError {
    constructor(message = 'Forbidden', context) {
        super('UNAUTHORIZED', message, 403, context);
    }
}
exports.ForbiddenError = ForbiddenError;
class ConflictError extends AppError {
    constructor(message, context) {
        super('CONFLICT', message, 409, context);
    }
}
exports.ConflictError = ConflictError;
class IdempotencyConflictError extends AppError {
    constructor(key) {
        super('IDEMPOTENCY_CONFLICT', `Duplicate idempotency key: ${key}`, 409, { key });
    }
}
exports.IdempotencyConflictError = IdempotencyConflictError;
class RateLimitedError extends AppError {
    constructor(retryAfter) {
        super('RATE_LIMITED', 'Rate limit exceeded', 429, { retryAfter });
    }
}
exports.RateLimitedError = RateLimitedError;
class PaymentRequiredError extends AppError {
    constructor(message = 'Payment required', context) {
        super('PAYMENT_REQUIRED', message, 402, context);
    }
}
exports.PaymentRequiredError = PaymentRequiredError;
class ProviderError extends AppError {
    constructor(provider, originalError) {
        super('PROVIDER_ERROR', `${provider} error: ${originalError.message}`, 502, {
            provider,
            originalMessage: originalError.message,
        });
    }
}
exports.ProviderError = ProviderError;
class InternalError extends AppError {
    constructor(message = 'Internal server error', context) {
        super('INTERNAL_ERROR', message, 500, context);
    }
}
exports.InternalError = InternalError;
// ============================================================================
// Error Factory
// ============================================================================
class ErrorFactory {
    static validation(message, context, path) {
        return new ValidationError(message, context, path);
    }
    static notFound(resource, id) {
        return new NotFoundError(resource, id);
    }
    static unauthorized(message, context) {
        return new UnauthorizedError(message, context);
    }
    static forbidden(message, context) {
        return new ForbiddenError(message, context);
    }
    static conflict(message, context) {
        return new ConflictError(message, context);
    }
    static idempotencyConflict(key) {
        return new IdempotencyConflictError(key);
    }
    static rateLimited(retryAfter) {
        return new RateLimitedError(retryAfter);
    }
    static paymentRequired(message, context) {
        return new PaymentRequiredError(message, context);
    }
    static provider(provider, error) {
        return new ProviderError(provider, error);
    }
    static internal(message, context) {
        return new InternalError(message, context);
    }
}
exports.ErrorFactory = ErrorFactory;
exports.Result = {
    ok(value) {
        return { ok: true, value };
    },
    err(error) {
        return { ok: false, error };
    },
    isOk(result) {
        return result.ok === true;
    },
    isErr(result) {
        return result.ok === false;
    },
};
// ============================================================================
// Export all
// ============================================================================
exports.Errors = {
    AppError,
    ValidationError,
    NotFoundError,
    UnauthorizedError,
    ForbiddenError,
    ConflictError,
    IdempotencyConflictError,
    RateLimitedError,
    PaymentRequiredError,
    ProviderError,
    InternalError,
    ErrorFactory,
    Result: exports.Result,
};
//# sourceMappingURL=index.js.map