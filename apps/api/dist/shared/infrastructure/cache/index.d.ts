/**
 * Cache Infrastructure
 * Redis client with connection management
 */
import Redis from 'ioredis';
declare global {
    var redis: Redis | undefined;
}
export declare function createRedisClient(): Redis;
export declare const redis: Redis<"legacy">;
export declare function disconnectRedis(): Promise<void>;
export default redis;
//# sourceMappingURL=index.d.ts.map