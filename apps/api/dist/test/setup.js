"use strict";
/**
 * Vitest Test Setup
 * Global test configuration and mocks
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMockUser = createMockUser;
exports.createMockSession = createMockSession;
exports.createMockDeal = createMockDeal;
const vitest_1 = require("vitest");
// ============================================================================
// Global Mocks
// ============================================================================
const originalRandomUUID = crypto.randomUUID;
let uuidCounter = 0;
beforeAll(() => {
    crypto.randomUUID = vitest_1.vi.fn(() => {
        uuidCounter++;
        return `test-uuid-${uuidCounter.toString().padStart(36 - 'test-uuid-'.length, '0')}`;
    });
});
afterAll(() => {
    crypto.randomUUID = originalRandomUUID;
});
const originalConsole = { ...console };
beforeAll(() => {
    console.log = vitest_1.vi.fn();
    console.warn = vitest_1.vi.fn();
    console.error = vitest_1.vi.fn();
    console.debug = vitest_1.vi.fn();
});
afterAll(() => {
    Object.assign(console, originalConsole);
});
// ============================================================================
// Test Utilities
// ============================================================================
function createMockUser(overrides = {}) {
    return {
        id: 'test-user-id',
        email: 'test@example.com',
        emailVerified: true,
        verificationTier: 'BASIC',
        mfaEnabled: false,
        ...overrides,
    };
}
function createMockSession(overrides = {}) {
    return {
        id: 'test-session-id',
        userId: 'test-user-id',
        expiresAt: new Date(Date.now() + 86400000),
        ...overrides,
    };
}
function createMockDeal(overrides = {}) {
    return {
        id: 'test-deal-id',
        buyerId: 'buyer-id',
        sellerId: 'seller-id',
        amountCents: 100000n,
        currency: 'USD',
        state: 'DRAFT',
        ...overrides,
    };
}
//# sourceMappingURL=setup.js.map