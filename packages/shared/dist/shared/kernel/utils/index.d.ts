/**
 * Shared Kernel - Utilities
 * Common utility functions and types
 */
import { Encryption, encryption } from './encryption';
export declare class DateTime {
    static now(): Date;
    static fromISO(iso: string): Date;
    static toISO(date: Date): string;
    static addDays(date: Date, days: number): Date;
    static addHours(date: Date, hours: number): Date;
    static isBefore(date1: Date, date2: Date): boolean;
    static isAfter(date1: Date, date2: Date): boolean;
    static diffInDays(date1: Date, date2: Date): number;
    static diffInHours(date1: Date, date2: Date): number;
    static formatForDisplay(date: Date, locale?: string): string;
    static formatForDisplayTime(date: Date, locale?: string): string;
}
export declare class UUID {
    static generate(): string;
    static isValid(uuid: string): boolean;
}
export type Option<T> = T | null;
export declare const Option: {
    some<T>(value: T): Option<T>;
    none<T>(): Option<T>;
    isSome<T>(option: Option<T>): option is T;
    isNone<T>(option: Option<T>): option is null;
    map<T, U>(option: Option<T>, fn: (value: T) => U): Option<U>;
    flatMap<T, U>(option: Option<T>, fn: (value: T) => Option<U>): Option<U>;
    getOrElse<T>(option: Option<T>, defaultValue: T): T;
    match<T, U>(option: Option<T>, onSome: (value: T) => U, onNone: () => U): U;
};
export interface PaginationParams {
    cursor?: string;
    limit: number;
}
export interface PaginatedResult<T> {
    items: T[];
    nextCursor?: string;
    hasMore: boolean;
}
export declare function createPaginationParams(cursor?: string, limit?: number, maxLimit?: number): PaginationParams;
export declare function encodeCursor(offset: number): string;
export declare function decodeCursor(cursor: string): number;
export declare function sanitizeString(input: string, maxLength?: number): string;
export declare function sanitizeHtml(input: string): string;
export { Encryption, encryption };
export declare const Utils: {
    readonly DateTime: typeof DateTime;
    readonly UUID: typeof UUID;
    readonly Option: {
        some<T>(value: T): Option<T>;
        none<T>(): Option<T>;
        isSome<T>(option: Option<T>): option is T;
        isNone<T>(option: Option<T>): option is null;
        map<T, U>(option: Option<T>, fn: (value: T) => U): Option<U>;
        flatMap<T, U>(option: Option<T>, fn: (value: T) => Option<U>): Option<U>;
        getOrElse<T>(option: Option<T>, defaultValue: T): T;
        match<T, U>(option: Option<T>, onSome: (value: T) => U, onNone: () => U): U;
    };
    readonly createPaginationParams: typeof createPaginationParams;
    readonly encodeCursor: typeof encodeCursor;
    readonly decodeCursor: typeof decodeCursor;
    readonly sanitizeString: typeof sanitizeString;
    readonly sanitizeHtml: typeof sanitizeHtml;
    readonly encryption: Encryption;
};
//# sourceMappingURL=index.d.ts.map