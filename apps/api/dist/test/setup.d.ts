/**
 * Vitest Test Setup
 * Global test configuration and mocks
 */
export declare function createMockUser(overrides?: {}): {
    id: string;
    email: string;
    emailVerified: boolean;
    verificationTier: string;
    mfaEnabled: boolean;
};
export declare function createMockSession(overrides?: {}): {
    id: string;
    userId: string;
    expiresAt: Date;
};
export declare function createMockDeal(overrides?: {}): {
    id: string;
    buyerId: string;
    sellerId: string;
    amountCents: bigint;
    currency: string;
    state: string;
};
//# sourceMappingURL=setup.d.ts.map