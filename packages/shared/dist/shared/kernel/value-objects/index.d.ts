/**
 * Shared Kernel - Value Objects
 * Immutable primitives with validation and business logic
 */
export declare abstract class ValueObject<T> {
    protected readonly value: T;
    constructor(value: T);
    getValue(): T;
    equals(other: ValueObject<T>): boolean;
    toString(): string;
}
export declare class UserId extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): UserId;
}
export declare class DealId extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): DealId;
}
export declare class ListingId extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): ListingId;
}
export declare class CategoryId extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): CategoryId;
}
export declare class PaymentId extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): PaymentId;
}
export declare class PayoutId extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): PayoutId;
}
export declare class Email extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
}
export declare class Currency extends ValueObject<string> {
    private static readonly schema;
    private static readonly SUPPORTED;
    constructor(value: string);
    static isSupported(currency: string): boolean;
}
export declare class Money extends ValueObject<{
    amountCents: bigint;
    currency: Currency;
}> {
    private static readonly schema;
    constructor(amountCents: bigint, currency: Currency);
    static fromCents(amountCents: bigint, currency: Currency): Money;
    static fromDollars(amount: number, currency: Currency): Money;
    get amountCents(): bigint;
    get currency(): Currency;
    add(other: Money): Money;
    subtract(other: Money): Money;
    multiply(factor: number): Money;
    toDollars(): number;
    toString(): string;
}
export declare class Percentage extends ValueObject<number> {
    private static readonly schema;
    constructor(basisPoints: number);
    static fromPercent(percent: number): Percentage;
    static fromBasisPoints(basisPoints: number): Percentage;
    toPercent(): number;
    toBasisPoints(): number;
    applyTo(money: Money): Money;
}
export declare class InvitationToken extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): InvitationToken;
}
export declare class AgreementHash extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(content: string): Promise<AgreementHash>;
}
export declare class IdempotencyKey extends ValueObject<string> {
    private static readonly schema;
    constructor(value: string);
    static create(): IdempotencyKey;
}
export declare const ValueObjects: {
    readonly UserId: typeof UserId;
    readonly DealId: typeof DealId;
    readonly ListingId: typeof ListingId;
    readonly CategoryId: typeof CategoryId;
    readonly PaymentId: typeof PaymentId;
    readonly PayoutId: typeof PayoutId;
    readonly Email: typeof Email;
    readonly Currency: typeof Currency;
    readonly Money: typeof Money;
    readonly Percentage: typeof Percentage;
    readonly InvitationToken: typeof InvitationToken;
    readonly AgreementHash: typeof AgreementHash;
    readonly IdempotencyKey: typeof IdempotencyKey;
};
//# sourceMappingURL=index.d.ts.map