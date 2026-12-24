"use strict";
/**
 * Database Infrastructure
 * Prisma client with connection management
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
exports.createPrismaClient = createPrismaClient;
exports.disconnectPrisma = disconnectPrisma;
const prisma_1 = require("@escrow-pigeon/api/generated/prisma");
const schema_1 = require("../../config/schema");
function createPrismaClient() {
    const config = (0, schema_1.getConfig)();
    const client = new prisma_1.PrismaClient({
        log: config.nodeEnv === 'development' ? ['query', 'error', 'warn'] : ['error'],
        datasources: {
            db: {
                url: config.databaseUrl,
            },
        },
    });
    client.$connect().catch((error) => {
        console.error('Failed to connect to database:', error);
        process.exit(1);
    });
    return client;
}
exports.prisma = global.prisma || createPrismaClient();
if (process.env.NODE_ENV !== 'production') {
    global.prisma = exports.prisma;
}
async function disconnectPrisma() {
    await exports.prisma.$disconnect();
}
exports.default = exports.prisma;
//# sourceMappingURL=index.js.map