/**
 * Shared Kernel - Base Entities
 * Immutable entity base classes with identity
 */
import { ValueObject } from '../value-objects';
export declare abstract class BaseEntity<ID extends ValueObject<string>> {
    readonly id: ID;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    constructor(id: ID, createdAt?: Date, updatedAt?: Date);
    equals(other: BaseEntity<ID>): boolean;
}
import { DomainEvent } from '../events';
export declare abstract class AggregateRoot<ID extends ValueObject<string>> extends BaseEntity<ID> {
    private _domainEvents;
    get domainEvents(): ReadonlyArray<DomainEvent>;
    protected addDomainEvent(event: DomainEvent): void;
    clearDomainEvents(): void;
}
export declare abstract class EntityReference<ID extends ValueObject<string>> {
    readonly id: ID;
    constructor(id: ID);
    equals(other: EntityReference<ID>): boolean;
}
export declare const Entities: {
    readonly BaseEntity: typeof BaseEntity;
    readonly AggregateRoot: typeof AggregateRoot;
    readonly EntityReference: typeof EntityReference;
};
//# sourceMappingURL=index.d.ts.map