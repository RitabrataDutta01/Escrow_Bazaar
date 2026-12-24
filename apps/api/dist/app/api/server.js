"use strict";
/**
 * Fastify Server
 * Main API server with tRPC endpoint, webhooks, and health checks
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createServer = createServer;
exports.start = start;
const fastify_1 = __importDefault(require("fastify"));
const cookie_1 = require("@fastify/cookie");
const cors_1 = require("@fastify/cors");
const helmet_1 = require("@fastify/helmet");
const rate_limit_1 = require("@fastify/rate-limit");
const sensible_1 = require("@fastify/sensible");
const swagger_1 = require("@fastify/swagger");
const swagger_ui_1 = require("@fastify/swagger-ui");
const fastify_2 = require("@trpc/server/adapters/fastify");
const stripe_1 = __importDefault(require("stripe"));
const context_1 = require("../../shared/api/context");
const router_1 = require("../../shared/api/router");
const schema_1 = require("../../config/schema");
const database_1 = require("../../shared/infrastructure/database");
const database_2 = require("../../shared/infrastructure/database");
const cache_1 = require("../../shared/infrastructure/cache");
const payments_1 = require("../../modules/payments");
// ============================================================================
// Server Creation
// ============================================================================
async function createServer() {
    const config = (0, schema_1.getConfig)();
    const server = (0, fastify_1.default)({
        logger: config.nodeEnv === 'development' ? {
            level: config.logLevel,
            transport: {
                target: 'pino-pretty',
                options: { colorize: true },
            },
        } : { level: config.logLevel },
        ajv: { customOptions: { strict: 'log' } },
    });
    // Initialize Stripe
    const stripe = new stripe_1.default(config.stripe.secretKey, {
        apiVersion: '2026-12-16.endive',
        typescript: true,
    });
    // Attach Stripe to server for webhook access
    server.stripe = stripe;
    // Plugins
    await server.register(sensible_1.fastifySensible);
    await server.register(cors_1.fastifyCors, {
        origin: config.appUrl,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-API-Version'],
    });
    // Content Security Policy - strict for API
    const cspDirectives = {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        fontSrc: ["'self'"],
        connectSrc: ["'self'"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
    };
    if (config.nodeEnv === 'development') {
        cspDirectives.scriptSrc = ["'self'", "'unsafe-inline'", "'unsafe-eval'"];
        cspDirectives.styleSrc = ["'self'", "'unsafe-inline'"];
    }
    await server.register(helmet_1.fastifyHelmet, {
        contentSecurityPolicy: {
            directives: cspDirectives,
        },
        hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
        referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
        crossOriginEmbedderPolicy: true,
        crossOriginOpenerPolicy: { policy: 'same-origin' },
        crossOriginResourcePolicy: { policy: 'same-origin' },
        xssFilter: true,
        noSniff: true,
        hidePoweredBy: true,
        dnsPrefetchControl: { allow: false },
        originAgentCluster: true,
    });
    await server.register(cookie_1.fastifyCookie, {
        secret: config.auth.secret,
        parseOptions: {
            httpOnly: true,
            secure: config.auth.cookieSecure,
            sameSite: 'lax',
            domain: config.auth.cookieDomain,
            path: '/',
        },
    });
    // Default rate limit
    await server.register(rate_limit_1.fastifyRateLimit, {
        max: config.rateLimit.default.max,
        timeWindow: config.rateLimit.default.windowMs,
        hook: 'onRequest',
        keyGenerator: (req) => req.ip,
        allowList: config.nodeEnv === 'development' ? ['127.0.0.1', '::1'] : [],
    });
    // Stricter rate limit for auth endpoints
    await server.register(rate_limit_1.fastifyRateLimit, {
        max: config.rateLimit.auth.max,
        timeWindow: config.rateLimit.auth.windowMs,
        hook: 'onRequest',
        keyGenerator: (req) => `auth:${req.ip}`,
        allowList: config.nodeEnv === 'development' ? ['127.0.0.1', '::1'] : [],
    });
    // Stricter rate limit for payment endpoints
    await server.register(rate_limit_1.fastifyRateLimit, {
        max: config.rateLimit.payment.max,
        timeWindow: config.rateLimit.payment.windowMs,
        hook: 'onRequest',
        keyGenerator: (req) => `payment:${req.ip}`,
        allowList: config.nodeEnv === 'development' ? ['127.0.0.1', '::1'] : [],
    });
    await server.register(swagger_1.fastifySwagger, {
        openapi: {
            info: {
                title: 'Escrow Pigeon API',
                description: 'API for Escrow Pigeon - Secure escrow platform for digital services',
                version: '0.1.0',
            },
            servers: [{ url: config.apiUrl, description: 'API Server' }],
            components: {
                securitySchemes: {
                    cookieAuth: { type: 'apiKey', in: 'cookie', name: config.auth.cookieName },
                },
            },
        },
    });
    await server.register(swagger_ui_1.fastifySwaggerUi, {
        routePrefix: '/docs',
        uiConfig: { docExpansion: 'list', deepLinking: true },
    });
    // ============================================================================
    // tRPC Endpoint
    // ============================================================================
    await server.register(fastify_2.fastifyTRPCPlugin, {
        prefix: '/api/trpc',
        trpcOptions: {
            router: router_1.appRouter,
            createContext: context_1.createContext,
            onError: ({ path, error }) => {
                console.error('tRPC error on %s:', path, error);
            }
        }
    });
    // ============================================================================
    // Webhook Endpoints
    // ============================================================================
    server.post('/api/webhooks/stripe', async (request, reply) => {
        const signature = request.headers['stripe-signature'];
        const config = (0, schema_1.getConfig)();
        if (!signature || !config.stripe.webhookSecret) {
            return reply.status(400).send({ error: 'Missing stripe signature or webhook secret' });
        }
        let event;
        try {
            event = stripe.webhooks.constructEvent(request.body, signature, config.stripe.webhookSecret);
        }
        catch (err) {
            console.error('Webhook signature verification failed:', err.message);
            return reply.status(400).send({ error: `Webhook Error: ${err.message}` });
        }
        try {
            await payments_1.paymentService.handleWebhook(event);
            return reply.send({ received: true });
        }
        catch (err) {
            console.error('Webhook handler error:', err);
            return reply.status(500).send({ error: 'Webhook handler failed' });
        }
    });
    server.post('/api/webhooks/paypal', async () => ({ received: true }));
    // ============================================================================
    // Health Check
    // ============================================================================
    server.get('/health', async () => {
        const dbHealthy = await database_1.prisma.$queryRaw `SELECT 1`.then(() => true).catch(() => false);
        return { status: 'ok', timestamp: new Date().toISOString(), database: dbHealthy ? 'healthy' : 'unhealthy', version: '0.1.0' };
    });
    // ============================================================================
    // Error Handling
    // ============================================================================
    server.setErrorHandler((error, request, reply) => {
        const statusCode = error.statusCode || 500;
        const message = statusCode === 500 ? 'Internal server error' : error.message;
        console.error('Request error:', error);
        return reply.status(statusCode).send({ error: { code: error.code || 'INTERNAL_ERROR', message } });
    });
    // ============================================================================
    // Graceful Shutdown
    // ============================================================================
    const shutdown = async () => {
        console.log('Shutting down...');
        await (0, database_2.disconnectPrisma)();
        await (0, cache_1.disconnectRedis)();
        await server.close();
        process.exit(0);
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
    return server;
}
// ============================================================================
// Start Server
// ============================================================================
async function start() {
    try {
        const server = await createServer();
        const config = (0, schema_1.getConfig)();
        await server.listen({ port: config.port, host: '0.0.0.0' });
        console.log(`Server running at ${config.apiUrl}`);
        console.log(`API docs at ${config.apiUrl}/docs`);
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}
if (import.meta.url === `file://${process.argv[1]}`) {
    start();
}
//# sourceMappingURL=server.js.map