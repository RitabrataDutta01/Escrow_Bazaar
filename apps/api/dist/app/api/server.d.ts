/**
 * Fastify Server
 * Main API server with tRPC endpoint, webhooks, and health checks
 */
export declare function createServer(): Promise<import("fastify").FastifyInstance<import("node:http").Server<typeof import("node:http").IncomingMessage, typeof import("node:http").ServerResponse>, import("node:http").IncomingMessage, import("node:http").ServerResponse<import("node:http").IncomingMessage>, import("fastify").FastifyBaseLogger, import("fastify").FastifyTypeProviderDefault>>;
declare function start(): Promise<void>;
export { start };
//# sourceMappingURL=server.d.ts.map