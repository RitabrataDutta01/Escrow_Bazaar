"use strict";
/**
 * Shared Kernel - Value Objects
 * Immutable primitives with validation and business logic
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValueObjects = exports.IdempotencyKey = exports.AgreementHash = exports.InvitationToken = exports.Percentage = exports.Money = exports.Currency = exports.Email = exports.PayoutId = exports.PaymentId = exports.CategoryId = exports.ListingId = exports.DealId = exports.UserId = exports.ValueObject = void 0;
const zod_1 = require("zod");
// ============================================================================
// Base Value Object
// ============================================================================
class ValueObject {
    value;
    constructor(value) {
        this.value = Object.freeze(value);
    }
    getValue() {
        return this.value;
    }
    equals(other) {
        if (!(other instanceof this.constructor))
            return false;
        return JSON.stringify(this.value) === JSON.stringify(other.getValue());
    }
    toString() {
        return JSON.stringify(this.value);
    }
}
exports.ValueObject = ValueObject;
// ============================================================================
// Primitive Value Objects
// ============================================================================
class UserId extends ValueObject {
    static schema = zod_1.z.string().uuid();
    constructor(value) {
        const parsed = UserId.schema.parse(value);
        super(parsed);
    }
    static create() {
        return new UserId(crypto.randomUUID());
    }
}
exports.UserId = UserId;
class DealId extends ValueObject {
    static schema = zod_1.z.string().uuid();
    constructor(value) {
        const parsed = DealId.schema.parse(value);
        super(parsed);
    }
    static create() {
        return new DealId(crypto.randomUUID());
    }
}
exports.DealId = DealId;
class ListingId extends ValueObject {
    static schema = zod_1.z.string().uuid();
    constructor(value) {
        const parsed = ListingId.schema.parse(value);
        super(parsed);
    }
    static create() {
        return new ListingId(crypto.randomUUID());
    }
}
exports.ListingId = ListingId;
class CategoryId extends ValueObject {
    static schema = zod_1.z.string().uuid();
    constructor(value) {
        const parsed = CategoryId.schema.parse(value);
        super(parsed);
    }
    static create() {
        return new CategoryId(crypto.randomUUID());
    }
}
exports.CategoryId = CategoryId;
class PaymentId extends ValueObject {
    static schema = zod_1.z.string().uuid();
    constructor(value) {
        const parsed = PaymentId.schema.parse(value);
        super(parsed);
    }
    static create() {
        return new PaymentId(crypto.randomUUID());
    }
}
exports.PaymentId = PaymentId;
class PayoutId extends ValueObject {
    static schema = zod_1.z.string().uuid();
    constructor(value) {
        const parsed = PayoutId.schema.parse(value);
        super(parsed);
    }
    static create() {
        return new PayoutId(crypto.randomUUID());
    }
}
exports.PayoutId = PayoutId;
class Email extends ValueObject {
    static schema = zod_1.z.string().email().toLowerCase().trim();
    constructor(value) {
        const parsed = Email.schema.parse(value);
        super(parsed);
    }
}
exports.Email = Email;
class Currency extends ValueObject {
    static schema = zod_1.z.string().length(3).toUpperCase();
    static SUPPORTED = ['USD', 'EUR', 'GBP'];
    constructor(value) {
        const parsed = Currency.schema.parse(value);
        if (!Currency.SUPPORTED.includes(parsed)) {
            throw new Error(`Unsupported currency: ${parsed}`);
        }
        super(parsed);
    }
    static isSupported(currency) {
        return Currency.SUPPORTED.includes(currency);
    }
}
exports.Currency = Currency;
class Money extends ValueObject {
    static schema = zod_1.z.object({
        amountCents: zod_1.z.bigint().nonnegative(),
        currency: zod_1.z.instanceof(Currency),
    });
    constructor(amountCents, currency) {
        const parsed = Money.schema.parse({ amountCents, currency });
        super(parsed);
    }
    static fromCents(amountCents, currency) {
        return new Money(amountCents, currency);
    }
    static fromDollars(amount, currency) {
        return new Money(BigInt(Math.round(amount * 100)), currency);
    }
    get amountCents() {
        return this.value.amountCents;
    }
    get currency() {
        return this.value.currency;
    }
    add(other) {
        if (!this.currency.equals(other.currency)) {
            throw new Error('Cannot add money with different currencies');
        }
        return new Money(this.amountCents + other.amountCents, this.currency);
    }
    subtract(other) {
        if (!this.currency.equals(other.currency)) {
            throw new Error('Cannot subtract money with different currencies');
        }
        return new Money(this.amountCents - other.amountCents, this.currency);
    }
    multiply(factor) {
        return new Money(this.amountCents * BigInt(Math.round(factor * 10000)) / 10000n, this.currency);
    }
    toDollars() {
        return Number(this.amountCents) / 100;
    }
    toString() {
        return `${this.toDollars().toFixed(2)} ${this.currency.getValue()}`;
    }
}
exports.Money = Money;
class Percentage extends ValueObject {
    static schema = zod_1.z.number().min(0).max(10000);
    constructor(basisPoints) {
        const parsed = Percentage.schema.parse(Math.round(basisPoints));
        super(parsed);
    }
    static fromPercent(percent) {
        return new Percentage(Math.round(percent * 100));
    }
    static fromBasisPoints(basisPoints) {
        return new Percentage(basisPoints);
    }
    toPercent() {
        return this.value / 100;
    }
    toBasisPoints() {
        return this.value;
    }
    applyTo(money) {
        const resultCents = (money.amountCents * BigInt(this.value)) / 10000n;
        return new Money(resultCents, money.currency);
    }
}
exports.Percentage = Percentage;
class InvitationToken extends ValueObject {
    static schema = zod_1.z.string().min(32).max(64);
    constructor(value) {
        const parsed = InvitationToken.schema.parse(value);
        super(parsed);
    }
    static create() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return new InvitationToken(Array.from(array, (b) => b.toString(16).padStart(2, '0')).join(''));
    }
}
exports.InvitationToken = InvitationToken;
class AgreementHash extends ValueObject {
    static schema = zod_1.z.string().length(64).regex(/^[a-f0-9]+$/);
    constructor(value) {
        const parsed = AgreementHash.schema.parse(value.toLowerCase());
        super(parsed);
    }
    static async create(content) {
        const encoder = new TextEncoder();
        const data = encoder.encode(content);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return new AgreementHash(hashArray.map((b) => b.toString(16).padStart(2, '0')).join(''));
    }
}
exports.AgreementHash = AgreementHash;
class IdempotencyKey extends ValueObject {
    static schema = zod_1.z.string().uuid();
    constructor(value) {
        const parsed = IdempotencyKey.schema.parse(value);
        super(parsed);
    }
    static create() {
        return new IdempotencyKey(crypto.randomUUID());
    }
}
exports.IdempotencyKey = IdempotencyKey;
// ============================================================================
// Export all
// ============================================================================
exports.ValueObjects = {
    UserId,
    DealId,
    ListingId,
    CategoryId,
    PaymentId,
    PayoutId,
    Email,
    Currency,
    Money,
    Percentage,
    InvitationToken,
    AgreementHash,
    IdempotencyKey,
};
//# sourceMappingURL=index.js.map