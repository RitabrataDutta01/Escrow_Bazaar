/**
 * Shared Kernel - Domain Events
 * Event-driven communication between modules
 */
export interface DomainEventMetadata {
    correlationId?: string;
    causationId?: string;
    userId?: string;
    timestamp: Date;
}
export declare abstract class DomainEvent {
    readonly eventId: string;
    readonly eventType: string;
    readonly aggregateId: string;
    readonly aggregateType: string;
    readonly occurredAt: Date;
    readonly metadata: DomainEventMetadata;
    constructor(aggregateType: string, aggregateId: string, metadata?: Partial<DomainEventMetadata>);
    abstract toJSON(): Record<string, unknown>;
}
export interface EventHandler<T extends DomainEvent> {
    handle(event: T): Promise<void>;
}
export interface EventBus {
    publish<T extends DomainEvent>(event: T): Promise<void>;
    subscribe<T extends DomainEvent>(eventType: string, handler: EventHandler<T>): void;
    unsubscribe<T extends DomainEvent>(eventType: string, handler: EventHandler<T>): void;
}
export declare class InMemoryEventBus implements EventBus {
    private handlers;
    publish<T extends DomainEvent>(event: T): Promise<void>;
    subscribe<T extends DomainEvent>(eventType: string, handler: EventHandler<T>): void;
    unsubscribe<T extends DomainEvent>(eventType: string, handler: EventHandler<T>): void;
}
export interface StoredEvent {
    id: string;
    aggregateType: string;
    aggregateId: string;
    eventType: string;
    eventVersion: number;
    payload: Record<string, unknown>;
    metadata: DomainEventMetadata;
    createdAt: Date;
}
export interface EventStore {
    append(event: DomainEvent): Promise<void>;
    getEvents(aggregateType: string, aggregateId: string): Promise<StoredEvent[]>;
    getEventsByCorrelationId(correlationId: string): Promise<StoredEvent[]>;
}
export declare const Events: {
    readonly DomainEvent: typeof DomainEvent;
    readonly InMemoryEventBus: typeof InMemoryEventBus;
};
//# sourceMappingURL=index.d.ts.map