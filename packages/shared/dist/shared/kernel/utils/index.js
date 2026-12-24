"use strict";
/**
 * Shared Kernel - Utilities
 * Common utility functions and types
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Utils = exports.encryption = exports.Encryption = exports.Option = exports.UUID = exports.DateTime = void 0;
exports.createPaginationParams = createPaginationParams;
exports.encodeCursor = encodeCursor;
exports.decodeCursor = decodeCursor;
exports.sanitizeString = sanitizeString;
exports.sanitizeHtml = sanitizeHtml;
const encryption_1 = require("./encryption");
Object.defineProperty(exports, "Encryption", { enumerable: true, get: function () { return encryption_1.Encryption; } });
Object.defineProperty(exports, "encryption", { enumerable: true, get: function () { return encryption_1.encryption; } });
// ============================================================================
// Date/Time Utilities
// ============================================================================
class DateTime {
    static now() {
        return new Date();
    }
    static fromISO(iso) {
        return new Date(iso);
    }
    static toISO(date) {
        return date.toISOString();
    }
    static addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }
    static addHours(date, hours) {
        const result = new Date(date);
        result.setHours(result.getHours() + hours);
        return result;
    }
    static isBefore(date1, date2) {
        return date1.getTime() < date2.getTime();
    }
    static isAfter(date1, date2) {
        return date1.getTime() > date2.getTime();
    }
    static diffInDays(date1, date2) {
        return Math.floor(Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24));
    }
    static diffInHours(date1, date2) {
        return Math.floor(Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60));
    }
    static formatForDisplay(date, locale = 'en-US') {
        return date.toLocaleDateString(locale, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    }
    static formatForDisplayTime(date, locale = 'en-US') {
        return date.toLocaleTimeString(locale, {
            hour: '2-digit',
            minute: '2-digit',
        });
    }
}
exports.DateTime = DateTime;
// ============================================================================
// UUID Utilities
// ============================================================================
class UUID {
    static generate() {
        return crypto.randomUUID();
    }
    static isValid(uuid) {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        return uuidRegex.test(uuid);
    }
}
exports.UUID = UUID;
exports.Option = {
    some(value) {
        return value;
    },
    none() {
        return null;
    },
    isSome(option) {
        return option !== null;
    },
    isNone(option) {
        return option === null;
    },
    map(option, fn) {
        return option !== null ? fn(option) : null;
    },
    flatMap(option, fn) {
        return option !== null ? fn(option) : null;
    },
    getOrElse(option, defaultValue) {
        return option !== null ? option : defaultValue;
    },
    match(option, onSome, onNone) {
        return option !== null ? onSome(option) : onNone();
    },
};
function createPaginationParams(cursor, limit = 20, maxLimit = 100) {
    return {
        cursor,
        limit: Math.min(limit, maxLimit),
    };
}
function encodeCursor(offset) {
    return Buffer.from(JSON.stringify({ offset }), 'utf-8').toString('base64');
}
function decodeCursor(cursor) {
    try {
        const decoded = JSON.parse(Buffer.from(cursor, 'base64').toString('utf-8'));
        return decoded.offset ?? 0;
    }
    catch {
        return 0;
    }
}
// ============================================================================
// Sanitization
// ============================================================================
function sanitizeString(input, maxLength = 10000) {
    return input.trim().slice(0, maxLength);
}
function sanitizeHtml(input) {
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}
exports.Utils = {
    DateTime,
    UUID,
    Option: exports.Option,
    createPaginationParams,
    encodeCursor,
    decodeCursor,
    sanitizeString,
    sanitizeHtml,
    encryption: encryption_1.encryption,
};
//# sourceMappingURL=index.js.map