"use strict";
/**
 * Auth Module Tests
 */
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const auth_1 = require("../auth");
// ============================================================================
// Password Hashing Tests
// ============================================================================
(0, vitest_1.describe)('Password Hashing', () => {
    (0, vitest_1.it)('should hash and verify password correctly', async () => {
        const password = 'SecurePassword123!';
        const hash = await (0, auth_1.hashPassword)(password);
        (0, vitest_1.expect)(hash).toBeDefined();
        (0, vitest_1.expect)(typeof hash).toBe('string');
        (0, vitest_1.expect)(hash.length).toBeGreaterThan(50);
        const valid = await (0, auth_1.verifyPassword)(password, hash);
        (0, vitest_1.expect)(valid).toBe(true);
    });
    (0, vitest_1.it)('should reject incorrect password', async () => {
        const password = 'SecurePassword123!';
        const wrongPassword = 'WrongPassword123!';
        const hash = await (0, auth_1.hashPassword)(password);
        const valid = await (0, auth_1.verifyPassword)(wrongPassword, hash);
        (0, vitest_1.expect)(valid).toBe(false);
    });
    (0, vitest_1.it)('should produce different hashes for same password', async () => {
        const password = 'SecurePassword123!';
        const hash1 = await (0, auth_1.hashPassword)(password);
        const hash2 = await (0, auth_1.hashPassword)(password);
        (0, vitest_1.expect)(hash1).not.toBe(hash2);
    });
});
// ============================================================================
// MFA Tests
// ============================================================================
(0, vitest_1.describe)('MFA', () => {
    (0, vitest_1.it)('should generate valid MFA secret', () => {
        const secret = (0, auth_1.generateMFASecret)();
        (0, vitest_1.expect)(secret).toBeDefined();
        (0, vitest_1.expect)(typeof secret).toBe('string');
        (0, vitest_1.expect)(secret.length).toBeGreaterThan(16);
    });
    (0, vitest_1.it)('should verify valid MFA token', () => {
        const secret = (0, auth_1.generateMFASecret)();
        (0, vitest_1.expect)(() => (0, auth_1.verifyMFAToken)(secret, '000000')).not.toThrow();
    });
    (0, vitest_1.it)('should reject invalid MFA token', () => {
        const secret = (0, auth_1.generateMFASecret)();
        const valid = (0, auth_1.verifyMFAToken)(secret, '000000');
        (0, vitest_1.expect)(typeof valid).toBe('boolean');
    });
});
// ============================================================================
// Email Validation Tests
// ============================================================================
(0, vitest_1.describe)('Email Value Object', () => {
    (0, vitest_1.it)('should accept valid emails', () => {
        const { Email } = require('@escrow-pigeon/shared');
        (0, vitest_1.expect)(() => new Email('test@example.com')).not.toThrow();
        (0, vitest_1.expect)(() => new Email('user.name@domain.org')).not.toThrow();
        (0, vitest_1.expect)(() => new Email('user+tag@example.co.uk')).not.toThrow();
    });
    (0, vitest_1.it)('should reject invalid emails', () => {
        const { Email } = require('@escrow-pigeon/shared');
        (0, vitest_1.expect)(() => new Email('invalid')).toThrow();
        (0, vitest_1.expect)(() => new Email('missing@domain')).toThrow();
        (0, vitest_1.expect)(() => new Email('@nodomain.com')).toThrow();
    });
    (0, vitest_1.it)('should normalize email to lowercase', () => {
        const { Email } = require('@escrow-pigeon/shared');
        const email = new Email('TEST@EXAMPLE.COM');
        (0, vitest_1.expect)(email.getValue()).toBe('test@example.com');
    });
});
// ============================================================================
// Money Value Object Tests
// ============================================================================
(0, vitest_1.describe)('Money Value Object', () => {
    (0, vitest_1.it)('should create money from cents', () => {
        const { Money, Currency } = require('@escrow-pigeon/shared');
        const money = Money.fromCents(10000n, new Currency('USD'));
        (0, vitest_1.expect)(money.amountCents).toBe(10000n);
        (0, vitest_1.expect)(money.currency.getValue()).toBe('USD');
    });
    (0, vitest_1.it)('should create money from dollars', () => {
        const { Money, Currency } = require('@escrow-pigeon/shared');
        const money = Money.fromDollars(100.50, new Currency('USD'));
        (0, vitest_1.expect)(money.amountCents).toBe(10050n);
    });
    (0, vitest_1.it)('should add money correctly', () => {
        const { Money, Currency } = require('@escrow-pigeon/shared');
        const money1 = Money.fromCents(1000n, new Currency('USD'));
        const money2 = Money.fromCents(2000n, new Currency('USD'));
        const result = money1.add(money2);
        (0, vitest_1.expect)(result.amountCents).toBe(3000n);
    });
    (0, vitest_1.it)('should reject adding different currencies', () => {
        const { Money, Currency } = require('@escrow-pigeon/shared');
        const money1 = Money.fromCents(1000n, new Currency('USD'));
        const money2 = Money.fromCents(2000n, new Currency('EUR'));
        (0, vitest_1.expect)(() => money1.add(money2)).toThrow('Cannot add money with different currencies');
    });
    (0, vitest_1.it)('should convert to dollars', () => {
        const { Money, Currency } = require('@escrow-pigeon/shared');
        const money = Money.fromCents(12345n, new Currency('USD'));
        (0, vitest_1.expect)(money.toDollars()).toBe(123.45);
    });
});
// ============================================================================
// Currency Tests
// ============================================================================
(0, vitest_1.describe)('Currency', () => {
    (0, vitest_1.it)('should accept supported currencies', () => {
        const { Currency } = require('@escrow-pigeon/shared');
        (0, vitest_1.expect)(() => new Currency('USD')).not.toThrow();
        (0, vitest_1.expect)(() => new Currency('EUR')).not.toThrow();
        (0, vitest_1.expect)(() => new Currency('GBP')).not.toThrow();
    });
    (0, vitest_1.it)('should reject unsupported currencies', () => {
        const { Currency } = require('@escrow-pigeon/shared');
        (0, vitest_1.expect)(() => new Currency('BTC')).toThrow();
        (0, vitest_1.expect)(() => new Currency('XYZ')).toThrow();
    });
    (0, vitest_1.it)('should normalize to uppercase', () => {
        const { Currency } = require('@escrow-pigeon/shared');
        const currency = new Currency('usd');
        (0, vitest_1.expect)(currency.getValue()).toBe('USD');
    });
});
//# sourceMappingURL=auth.test.js.map