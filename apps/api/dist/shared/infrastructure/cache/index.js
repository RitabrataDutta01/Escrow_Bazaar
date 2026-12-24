"use strict";
/**
 * Cache Infrastructure
 * Redis client with connection management
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redis = void 0;
exports.createRedisClient = createRedisClient;
exports.disconnectRedis = disconnectRedis;
const ioredis_1 = __importDefault(require("ioredis"));
const schema_1 = require("../../config/schema");
function createRedisClient() {
    const config = (0, schema_1.getConfig)();
    const client = new ioredis_1.default(config.redisUrl, {
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => {
            if (times > 3)
                return null;
            return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
    });
    client.on('error', (error) => {
        console.error('Redis connection error:', error);
    });
    client.on('connect', () => {
        console.log('Redis connected');
    });
    client.connect().catch((error) => {
        console.error('Failed to connect to Redis:', error);
    });
    return client;
}
exports.redis = global.redis || createRedisClient();
if (process.env.NODE_ENV !== 'production') {
    global.redis = exports.redis;
}
async function disconnectRedis() {
    await exports.redis.quit();
}
exports.default = exports.redis;
//# sourceMappingURL=index.js.map