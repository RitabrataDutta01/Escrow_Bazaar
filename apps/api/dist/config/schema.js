"use strict";
/**
 * Application Configuration Schema
 * Zod-validated environment configuration
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.configSchema = void 0;
exports.getConfig = getConfig;
exports.resetConfig = resetConfig;
const zod_1 = require("zod");
exports.configSchema = zod_1.z.object({
    nodeEnv: zod_1.z.enum(['development', 'staging', 'production']).default('development'),
    port: zod_1.z.coerce.number().default(3000),
    apiUrl: zod_1.z.string().url(),
    appUrl: zod_1.z.string().url(),
    databaseUrl: zod_1.z.string().url(),
    redisUrl: zod_1.z.string().url(),
    minio: zod_1.z.object({
        endpoint: zod_1.z.string(),
        port: zod_1.z.coerce.number(),
        accessKey: zod_1.z.string(),
        secretKey: zod_1.z.string(),
        bucket: zod_1.z.string(),
        useSSL: zod_1.z.coerce.boolean(),
    }),
    auth: zod_1.z.object({
        secret: zod_1.z.string().min(32),
        cookieName: zod_1.z.string().default('ep_session'),
        cookieDomain: zod_1.z.string().default('localhost'),
        cookieSecure: zod_1.z.coerce.boolean().default(false),
        sessionTtlDays: zod_1.z.coerce.number().default(14),
        sessionIdleTtlMinutes: zod_1.z.coerce.number().default(30),
        encryptionKey: zod_1.z.string().min(44), // Base64-encoded 32-byte key
    }),
    email: zod_1.z.object({
        apiKey: zod_1.z.string().startsWith('re_'),
        from: zod_1.z.string().email(),
    }),
    stripe: zod_1.z.object({
        secretKey: zod_1.z.string().startsWith('sk_'),
        publishableKey: zod_1.z.string().startsWith('pk_'),
        webhookSecret: zod_1.z.string().startsWith('whsec_'),
        connectClientId: zod_1.z.string().startsWith('ca_'),
    }),
    platform: zod_1.z.object({
        feePercent: zod_1.z.coerce.number().default(2.5),
        minFeeCents: zod_1.z.coerce.number().default(50),
        maxFeeCents: zod_1.z.coerce.number().default(10000),
        currency: zod_1.z.string().default('USD'),
    }),
    features: zod_1.z.object({
        mfa: zod_1.z.coerce.boolean().default(true),
        marketplace: zod_1.z.coerce.boolean().default(false),
        disputes: zod_1.z.coerce.boolean().default(false),
    }),
    rateLimit: zod_1.z.object({
        default: zod_1.z.object({
            max: zod_1.z.coerce.number().default(100),
            windowMs: zod_1.z.coerce.number().default(60000),
        }),
        auth: zod_1.z.object({
            max: zod_1.z.coerce.number().default(10),
            windowMs: zod_1.z.coerce.number().default(60000),
        }),
        payment: zod_1.z.object({
            max: zod_1.z.coerce.number().default(5),
            windowMs: zod_1.z.coerce.number().default(60000),
        }),
    }),
    logLevel: zod_1.z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});
let cachedConfig = null;
function getConfig() {
    if (cachedConfig)
        return cachedConfig;
    const result = exports.configSchema.safeParse({
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT,
        apiUrl: process.env.API_URL,
        appUrl: process.env.APP_URL,
        databaseUrl: process.env.DATABASE_URL,
        redisUrl: process.env.REDIS_URL,
        minio: {
            endpoint: process.env.MINIO_ENDPOINT,
            port: process.env.MINIO_PORT,
            accessKey: process.env.MINIO_ACCESS_KEY,
            secretKey: process.env.MINIO_SECRET_KEY,
            bucket: process.env.MINIO_BUCKET,
            useSSL: process.env.MINIO_USE_SSL,
        },
        auth: {
            secret: process.env.AUTH_SECRET,
            cookieName: process.env.AUTH_COOKIE_NAME,
            cookieDomain: process.env.AUTH_COOKIE_DOMAIN,
            cookieSecure: process.env.AUTH_COOKIE_SECURE,
            sessionTtlDays: process.env.AUTH_SESSION_TTL_DAYS,
            sessionIdleTtlMinutes: process.env.AUTH_SESSION_IDLE_TTL_MINUTES,
        },
        email: {
            apiKey: process.env.RESEND_API_KEY,
            from: process.env.EMAIL_FROM,
        },
        stripe: {
            secretKey: process.env.STRIPE_SECRET_KEY,
            publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
            webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
            connectClientId: process.env.STRIPE_CONNECT_CLIENT_ID,
        },
        platform: {
            feePercent: process.env.PLATFORM_FEE_PERCENT,
            minFeeCents: process.env.PLATFORM_MIN_FEE_CENTS,
            maxFeeCents: process.env.PLATFORM_MAX_FEE_CENTS,
            currency: process.env.PLATFORM_CURRENCY,
        },
        features: {
            mfa: process.env.FEATURE_MFA,
            marketplace: process.env.FEATURE_MARKETPLACE,
            disputes: process.env.FEATURE_DISPUTES,
        },
        rateLimit: {
            default: {
                max: process.env.RATE_LIMIT_DEFAULT_MAX,
                windowMs: process.env.RATE_LIMIT_DEFAULT_WINDOW_MS,
            },
            auth: {
                max: process.env.RATE_LIMIT_AUTH_MAX,
                windowMs: process.env.RATE_LIMIT_AUTH_WINDOW_MS,
            },
            payment: {
                max: process.env.RATE_LIMIT_PAYMENT_MAX,
                windowMs: process.env.RATE_LIMIT_PAYMENT_WINDOW_MS,
            },
        },
        logLevel: process.env.LOG_LEVEL,
    });
    if (!result.success) {
        console.error('Configuration validation failed:');
        console.error(result.error.format());
        throw new Error('Invalid configuration');
    }
    cachedConfig = result.data;
    return cachedConfig;
}
function resetConfig() {
    cachedConfig = null;
}
//# sourceMappingURL=schema.js.map