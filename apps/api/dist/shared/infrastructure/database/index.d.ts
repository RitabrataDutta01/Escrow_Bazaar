/**
 * Database Infrastructure
 * Prisma client with connection management
 */
import { PrismaClient } from '@escrow-pigeon/api/generated/prisma';
declare global {
    var prisma: PrismaClient | undefined;
}
export declare function createPrismaClient(): PrismaClient;
export declare const prisma: any;
export declare function disconnectPrisma(): Promise<void>;
export default prisma;
//# sourceMappingURL=index.d.ts.map