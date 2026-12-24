"use strict";
/**
 * Shared Kernel - Base Entities
 * Immutable entity base classes with identity
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Entities = exports.EntityReference = exports.AggregateRoot = exports.BaseEntity = void 0;
// ============================================================================
// Base Entity
// ============================================================================
class BaseEntity {
    id;
    createdAt;
    updatedAt;
    constructor(id, createdAt = new Date(), updatedAt = new Date()) {
        this.id = id;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
    equals(other) {
        if (!(other instanceof this.constructor))
            return false;
        return this.id.equals(other.id);
    }
}
exports.BaseEntity = BaseEntity;
class AggregateRoot extends BaseEntity {
    _domainEvents = [];
    get domainEvents() {
        return this._domainEvents;
    }
    addDomainEvent(event) {
        this._domainEvents.push(event);
    }
    clearDomainEvents() {
        this._domainEvents = [];
    }
}
exports.AggregateRoot = AggregateRoot;
// ============================================================================
// Entity Reference (for cross-aggregate references)
// ============================================================================
class EntityReference {
    id;
    constructor(id) {
        this.id = id;
    }
    equals(other) {
        if (!(other instanceof this.constructor))
            return false;
        return this.id.equals(other.id);
    }
}
exports.EntityReference = EntityReference;
// ============================================================================
// Export all
// ============================================================================
exports.Entities = {
    BaseEntity,
    AggregateRoot,
    EntityReference,
};
//# sourceMappingURL=index.js.map