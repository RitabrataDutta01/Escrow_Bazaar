/**
 * Application Configuration Schema
 * Zod-validated environment configuration
 */
import { z } from 'zod';
export declare const configSchema: z.ZodObject<{
    nodeEnv: z.ZodDefault<z.ZodEnum<{
        development: "development";
        staging: "staging";
        production: "production";
    }>>;
    port: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    apiUrl: z.ZodString;
    appUrl: z.ZodString;
    databaseUrl: z.ZodString;
    redisUrl: z.ZodString;
    minio: z.ZodObject<{
        endpoint: z.ZodString;
        port: z.ZodCoercedNumber<unknown>;
        accessKey: z.ZodString;
        secretKey: z.ZodString;
        bucket: z.ZodString;
        useSSL: z.ZodCoercedBoolean<unknown>;
    }, z.core.$strip>;
    auth: z.ZodObject<{
        secret: z.ZodString;
        cookieName: z.ZodDefault<z.ZodString>;
        cookieDomain: z.ZodDefault<z.ZodString>;
        cookieSecure: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
        sessionTtlDays: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        sessionIdleTtlMinutes: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        encryptionKey: z.ZodString;
    }, z.core.$strip>;
    email: z.ZodObject<{
        apiKey: z.ZodString;
        from: z.ZodString;
    }, z.core.$strip>;
    stripe: z.ZodObject<{
        secretKey: z.ZodString;
        publishableKey: z.ZodString;
        webhookSecret: z.ZodString;
        connectClientId: z.ZodString;
    }, z.core.$strip>;
    platform: z.ZodObject<{
        feePercent: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        minFeeCents: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        maxFeeCents: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        currency: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>;
    features: z.ZodObject<{
        mfa: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
        marketplace: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
        disputes: z.ZodDefault<z.ZodCoercedBoolean<unknown>>;
    }, z.core.$strip>;
    rateLimit: z.ZodObject<{
        default: z.ZodObject<{
            max: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
            windowMs: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        }, z.core.$strip>;
        auth: z.ZodObject<{
            max: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
            windowMs: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        }, z.core.$strip>;
        payment: z.ZodObject<{
            max: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
            windowMs: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        }, z.core.$strip>;
    }, z.core.$strip>;
    logLevel: z.ZodDefault<z.ZodEnum<{
        error: "error";
        debug: "debug";
        info: "info";
        warn: "warn";
    }>>;
}, z.core.$strip>;
export type Config = z.infer<typeof configSchema>;
export declare function getConfig(): Config;
export declare function resetConfig(): void;
//# sourceMappingURL=schema.d.ts.map