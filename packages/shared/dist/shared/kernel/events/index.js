"use strict";
/**
 * Shared Kernel - Domain Events
 * Event-driven communication between modules
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Events = exports.InMemoryEventBus = exports.DomainEvent = void 0;
class DomainEvent {
    eventId;
    eventType;
    aggregateId;
    aggregateType;
    occurredAt;
    metadata;
    constructor(aggregateType, aggregateId, metadata = {}) {
        this.eventId = crypto.randomUUID();
        this.eventType = this.constructor.name;
        this.aggregateType = aggregateType;
        this.aggregateId = aggregateId;
        this.occurredAt = new Date();
        this.metadata = {
            correlationId: metadata.correlationId,
            causationId: metadata.causationId,
            userId: metadata.userId,
            timestamp: metadata.timestamp || new Date(),
        };
    }
}
exports.DomainEvent = DomainEvent;
// ============================================================================
// In-Memory Event Bus (for development/testing)
// ============================================================================
class InMemoryEventBus {
    handlers = new Map();
    async publish(event) {
        const handlers = this.handlers.get(event.eventType) || [];
        await Promise.all(handlers.map((handler) => handler.handle(event)));
    }
    subscribe(eventType, handler) {
        const existing = this.handlers.get(eventType) || [];
        existing.push(handler);
        this.handlers.set(eventType, existing);
    }
    unsubscribe(eventType, handler) {
        const existing = this.handlers.get(eventType) || [];
        const filtered = existing.filter((h) => h !== handler);
        this.handlers.set(eventType, filtered);
    }
}
exports.InMemoryEventBus = InMemoryEventBus;
// ============================================================================
// Export all
// ============================================================================
exports.Events = {
    DomainEvent,
    InMemoryEventBus,
};
//# sourceMappingURL=index.js.map