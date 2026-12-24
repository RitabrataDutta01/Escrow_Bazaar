# Escrow Bazaar — Architecture Review Report

**Audit Date:** 2026-12-18  
**Scope:** Architecture design vs. implementation across apps/api, apps/web, packages/*, docs/

---

## Architecture Overview

### Stated Architecture (from `SYSTEM_ARCHITECTURE.md`)

**Pattern:** Modular Monolith  
**Principles:**
- Single deployable unit with clear internal boundaries
- API-first with typed contracts (tRPC)
- Event-driven internally (domain events)
- Provider-agnostic payments (adapter pattern)
- Immutable event log for audit
- Stateless horizontal scaling
- Infrastructure as Code

### Module Structure (Documented)

```
src/
├── modules/
│   ├── auth/                    # Authentication & sessions
│   ├── users/                   # User profiles, verification, settings
│   ├── deals/                   # Core deal domain
│   ├── marketplace/             # Listings, categories, search, reviews
│   ├── payments/                # Payment provider abstraction
│   ├── disputes/                # Dispute resolution workflow
│   ├── admin/                   # Admin operations, analytics, configuration
│   └── notifications/           # Cross-cutting notification delivery
├── shared/
│   ├── kernel/                  # Shared domain primitives
│   ├── infrastructure/          # Shared infrastructure adapters
│   └── api/                     # tRPC router composition, middleware, context
├── app/
│   ├── api/                     # Fastify server, tRPC endpoint, webhook routes
│   ├── web/                     # React frontend (Vite + TanStack Router)
│   └── worker/                  # Background job processor (BullMQ)
└── config/                      # Environment-specific configuration
```

---

## Module & Dependency Analysis

### Actual vs. Documented Implementation

| Module | Documented Structure | Actual Implementation | Gap |
|--------|---------------------|----------------------|-----|
| **auth** | domain, ports, adapters, use-cases, events | Single `index.ts` with all logic | No port/adapter separation; no event publishing |
| **users** | domain, ports, adapters, use-cases, events | `index.ts` (service) + `router.ts` | Direct Prisma imports; no repository port |
| **deals** | domain, ports, adapters, use-cases, events, scheduler | `index.ts` (service) + `router.ts` | Direct Prisma/Redis; no ports; no scheduler |
| **marketplace** | domain, ports, adapters, use-cases, events | `index.ts` (service) + `router.ts` | Direct Prisma; no search engine port |
| **payments** | domain, ports, adapters, use-cases, events, webhooks | `index.ts` (service) + `router.ts` | Good Stripe adapter; no provider port abstraction |
| **disputes** | domain, ports, adapters, use-cases, events | `index.ts` (service) + `router.ts` | Direct Prisma; no reviewer pool port |
| **admin** | domain, ports, adapters, use-cases, events | `index.ts` (service) + `router.ts` | Direct Prisma; missing models |
| **notifications** | domain, ports, adapters, use-cases, events | `index.ts` (service) + `router.ts` | Direct Prisma/Resend; no channel ports |

### Cross-Module Import Analysis

**Rule:** "No direct cross-module imports" (enforced by ESLint `no-restricted-imports`)

**Reality:** No ESLint config exists → rule not enforced

**Actual Dependencies Found:**

```
deals/index.ts → imports from: users (getVerificationLimits), auth (verifyPassword, lucia)
disputes/index.ts → imports from: deals (prisma.deal)
payments/index.ts → standalone (only prisma, stripe)
notifications/index.ts → standalone (only prisma, resend)
admin/index.ts → standalone (only prisma)
users/index.ts → imports from: auth (verifyPassword, lucia)
auth/index.ts → standalone (prisma, redis, otplib)
```

**Violations:**
- `deals` imports `users` and `auth` directly (should use ports/events)
- `users` imports `auth` directly (circular risk)
- `disputes` accesses `prisma.deal` directly (should use deals port)

### Shared Kernel Usage

**Documented:** Only primitives (value objects, entities, events, errors, utils)

**Actual Usage:**
- `@escrow-pigeon/shared` exports: value-objects, entities, events, errors, utils
- All modules import from shared kernel correctly
- **Good:** No business logic in shared kernel

### Event-Driven Communication

**Documented:** `EventBus.publish()` for domain events; consumers subscribe

**Implementation:** **NOT FOUND** — No `EventBus` class, no event publishing in services

**Expected Events (from docs):**
- `UserRegistered`, `EmailVerified`, `MFAEnabled`
- `DealCreated`, `AgreementAccepted`, `PaymentAuthorized`, `DeliverySubmitted`, `DisputeOpened`, `DealCompleted`
- `ListingPublished`, `ReviewSubmitted`, `ListingReported`
- `PaymentAuthorized`, `PaymentCaptured`, `FundsReleased`, `PayoutCreated`, `RefundInitiated`
- `DisputeOpened`, `EvidenceSubmitted`, `DecisionRecorded`, `AppealFiled`
- `FeeRuleUpdated`, `CurrencyEnabled`, `UserSuspended`
- `NotificationSent`, `NotificationFailed`

**Actual:** Services call each other directly or via shared Prisma; no event publishing

---

## Design Quality Evaluation

### SOLID Principles Assessment

| Principle | Score | Evidence |
|-----------|-------|----------|
| **Single Responsibility** | 7/10 | Services group related use-cases; but `DealService` handles creation, invitation, acceptance, timeline — could split |
| **Open/Closed** | 6/10 | Payment adapter pattern allows new providers; but no interface for `PaymentProvider` port |
| **Liskov Substitution** | 8/10 | Value objects properly immutable; entities follow contracts |
| **Interface Segregation** | 5/10 | No explicit port interfaces; adapters not swappable (Prisma direct) |
| **Dependency Inversion** | 4/10 | High-level modules depend on Prisma directly; should depend on repository ports |

### Domain-Driven Design Evaluation

| DDD Concept | Implementation | Score |
|-------------|---------------|-------|
| **Value Objects** | Excellent — Money, Email, Currency, Percentage, AgreementHash, InvitationToken, IdempotencyKey | 9/10 |
| **Entities** | Basic — `BaseEntity`, `AggregateRoot` exported but not used consistently | 5/10 |
| **Aggregates** | Not clearly defined — `Deal` has `Agreement`, `Milestone`, `Evidence` but no aggregate root enforcement | 4/10 |
| **Domain Events** | Documented but not implemented | 1/10 |
| **Repositories** | Not implemented — Prisma used directly | 2/10 |
| **Factories** | `DealService.createDeal` acts as factory | 6/10 |
| **Services** | Application services exist per module | 7/10 |

### Abstraction Quality

**Strengths:**
- `PaymentService` abstracts Stripe well (could swap to PayPal adapter)
- `Money` value object encapsulates currency arithmetic
- `AgreementHash` provides cryptographic integrity
- `Percentage` handles basis points correctly

**Weaknesses:**
- No `UserRepository`, `DealRepository`, `PaymentRepository` interfaces
- `PrismaClient` leaked into domain services
- No `EventBus` for decoupling
- `Cache`/`Redis` used directly in `DealService` (invitation tokens)

---

## Coupling & Cohesion Analysis

### Coupling Metrics

| Module | Afferent (incoming) | Efferent (outgoing) | Instability |
|--------|---------------------|---------------------|-------------|
| auth | 2 (users, deals) | 0 | 0.00 (stable) |
| users | 1 (deals) | 1 (auth) | 0.50 |
| deals | 1 (disputes) | 3 (users, auth, prisma, redis) | 0.75 |
| marketplace | 0 | 1 (prisma) | 1.00 |
| payments | 1 (deals) | 1 (prisma, stripe) | 0.50 |
| disputes | 0 | 1 (prisma) | 1.00 |
| admin | 0 | 1 (prisma) | 1.00 |
| notifications | 0 | 1 (prisma, resend) | 1.00 |

**Observation:** `deals` is highly unstable (depends on many); `auth` is stable (no dependencies). This is acceptable for a modular monolith where `auth` is a kernel module.

### Cohesion Assessment

| Module | Cohesion | Issues |
|--------|----------|--------|
| auth | High | All auth concerns in one file; could split MFA, sessions, tokens |
| users | High | Profile, verification, notifications, preferences — related |
| deals | Medium | Creation, invitation, acceptance, timeline, milestones — large service |
| marketplace | High | Listings, categories, reviews, search — cohesive |
| payments | High | Stripe Connect operations — well-focused |
| disputes | High | Dispute lifecycle, evidence, messages, resolution — cohesive |
| admin | Medium | Stats, users, fee rules, payouts — diverse but admin-related |
| notifications | High | Multi-channel delivery — cohesive |

---

## Architectural Weaknesses

### 1. Missing Port/Adapter Implementation (CRITICAL)
**Problem:** Architecture documents port/adapter pattern but implementation uses Prisma directly everywhere.

**Impact:** 
- Cannot swap database (testing, migration)
- Cannot mock for unit tests
- Business logic tied to ORM

**Fix:** Define repository interfaces in `shared/kernel/ports`; implement in `modules/*/adapters`

### 2. Event Bus Not Implemented (HIGH)
**Problem:** Core architectural principle (event-driven) missing entirely.

**Impact:**
- Modules tightly coupled via direct calls
- No audit trail of domain events
- Cannot replay/debug from event log
- `DomainEvent` model exists in Prisma but unused

**Fix:** Implement `EventBus` with in-memory (dev) / Redis (prod) transport; publish from use-cases

### 3. Missing Prisma Models (HIGH)
**Problem:** Code references models not in schema.

| Missing Model | Referenced By | Impact |
|---------------|--------------|--------|
| `UserRole` enum | `admin/index.ts` | Compilation error |
| `NotificationPreference` | `notifications/index.ts` | Runtime error |
| `NotificationChannel` enum | `notifications/index.ts` | Compilation error |
| `FeeRule` | `admin/index.ts` | Runtime error |
| `AdminAction` | `admin/index.ts` | Runtime error |
| `PayoutSchedule` | `admin/index.ts` | Runtime error |

### 4. Invalid Prisma Schema (CRITICAL)
**Problem:** 14 validation errors — `@@index` with `where` clause not supported.

**Affected Models:**
- `Notification` (line 543)
- `DomainEvent` (line 571)
- `IdempotencyKey` (line 584)
- Plus 11 more

**Fix:** Remove `where` clauses from indexes; use partial indexes via migration SQL if needed

### 5. Configuration Schema Mismatch (MEDIUM)
**Problem:** `config/schema.ts` references `UserRole` enum not in Prisma.

```typescript
// config/schema.ts doesn't reference UserRole but admin/index.ts does
role?: UserRole;  // UserRole from @prisma/client — doesn't exist
```

### 6. Inconsistent Error Handling (MEDIUM)
- `ForbiddenError` uses code `'UNAUTHORIZED'` (should be `'FORBIDDEN'`)
- Some services throw `TRPCError` directly, others use `AppError` hierarchy
- No global error boundary for unhandled exceptions

### 7. No API Versioning (LOW)
- Documented in `API_SPECIFICATION.md` but not implemented in router
- tRPC doesn't have built-in versioning; needs namespace or header-based approach

---

## Scalability Considerations

### Current Bottlenecks

| Component | Current Limit | Scaling Strategy |
|-----------|---------------|------------------|
| **API Pods** | Single process (Fastify) | Horizontal (stateless) — documented up to 20 replicas |
| **Database** | Single primary + replicas | Read replicas for queries; connection pooling (Prisma) |
| **Redis** | Single instance | Cluster mode (6 shards) — documented |
| **Workers** | BullMQ single queue | Horizontal workers; queue partitioning by job type |
| **File Storage** | S3/MinIO | Horizontal (S3) — no bottleneck |
| **Webhooks** | Single endpoint | Idempotency + queue processing — needs DLQ |

### State Management
- **Sessions:** Redis (distributed) ✅
- **Rate Limiting:** Redis (distributed) ✅
- **Cache:** Redis (not yet used) ⚠️
- **Queue:** BullMQ on Redis ✅
- **File Uploads:** S3 presigned URLs ✅

### Concurrency Risks
1. **Deal State Transitions** — No optimistic locking; race condition on `acceptInvitation` (two parties accepting simultaneously)
2. **Payment Capture** — Webhook + manual release could double-capture (idempotency key mitigates)
3. **Dispute Evidence** — Concurrent submissions possible (no locking)
4. **View Count Increment** — `incrementViewCount` uses `increment` (atomic) ✅

---

## Recommended Improvements

### P0 — Critical (Architecture Blocking)
1. **Fix Prisma schema** — Remove invalid indexes; add missing models/enums
2. **Implement repository ports** — Define interfaces in `shared/kernel/ports/repositories`
3. **Add EventBus** — Minimal implementation for domain event publishing
4. **Wire tRPC adapter** — Replace placeholder in `server.ts`

### P1 — High (Structural)
5. **Extract use-cases from services** — Separate `DealService` into `CreateDealUseCase`, `AcceptInvitationUseCase`, etc.
6. **Implement adapter pattern for payments** — Define `PaymentProvider` port; `StripeAdapter` implements
7. **Add request context correlation IDs** — Pass through all layers for tracing
8. **Implement API versioning strategy** — Namespace or header-based

### P2 — Medium (Quality)
9. **Split large services** — `DealService` → multiple use-case classes
10. **Add circuit breaker** — For Stripe, Resend, external APIs
11. **Implement caching layer** — Redis cache for categories, listings, user profiles
12. **Add database migration strategy** — Baseline + versioned migrations

### P3 — Long-term (Evolution)
13. **Extract worker service** — Separate `app/worker` for BullMQ processors
14. **Consider service extraction** — If team grows: payments, notifications, marketplace as separate services
15. **Add GraphQL gateway** — If multiple clients need different data shapes
16. **Event sourcing** — For deal/payment audit trail (if compliance requires)

---

## Architecture Decision Records (Implicit)

| Decision | Current Choice | Documented? | Reversible? |
|----------|---------------|-------------|-------------|
| Monolith vs Microservices | Modular Monolith | ✅ `SYSTEM_ARCHITECTURE.md` | Yes (module boundaries) |
| API Style | tRPC (RPC) | ✅ | Yes (could add REST) |
| Database | PostgreSQL + Prisma | ✅ | Yes (repository ports) |
| Auth | Lucia (session cookies) | ✅ | Yes (adapter pattern) |
| Payments | Stripe Connect | ✅ | Yes (adapter pattern) |
| Queue | BullMQ + Redis | ✅ | Yes (job processor interface) |
| Frontend | React + TanStack Router | ✅ | Yes (separate deployable) |
| Styling | Tailwind CSS | ✅ | Yes |
| State Management | TanStack Query (server) + React (client) | ✅ | Yes |

---

## Module Interface Contracts (Recommended)

### DealRepository Port
```typescript
// shared/kernel/ports/repositories/DealRepository.ts
export interface DealRepository {
  create(data: CreateDealData): Promise<Deal>;
  findById(id: string): Promise<Deal | null>;
  findByUser(userId: string, filters: DealFilters): Promise<PaginatedDeals>;
  update(id: string, data: Partial<Deal>): Promise<Deal>;
  updateState(id: string, state: DealState): Promise<Deal>;
  addTimelineEvent(event: DealTimelineEvent): Promise<void>;
}
```

### PaymentProvider Port
```typescript
// shared/kernel/ports/payments/PaymentProvider.ts
export interface PaymentProvider {
  createConnectAccount(params: ConnectAccountParams): Promise<ConnectAccount>;
  createPaymentIntent(params: PaymentIntentParams): Promise<PaymentIntent>;
  capturePayment(paymentIntentId: string, amount?: number): Promise<PaymentIntent>;
  cancelPayment(paymentIntentId: string): Promise<PaymentIntent>;
  createRefund(params: RefundParams): Promise<Refund>;
  verifyWebhook(payload: string, signature: string): WebhookEvent;
}
```

### EventBus Interface
```typescript
// shared/kernel/events/EventBus.ts
export interface EventBus {
  publish(event: DomainEvent): Promise<void>;
  subscribe(eventType: string, handler: EventHandler): void;
}
```

---

## Summary

| Aspect | Score | Trend |
|--------|-------|-------|
| **Architectural Vision** | 9/10 | Strong documentation |
| **Implementation Fidelity** | 4/10 | Significant gaps |
| **Modularity** | 6/10 | Good boundaries but leaky |
| **Extensibility** | 5/10 | Adapter pattern partial |
| **Testability** | 3/10 | No ports for mocking |
| **Operational Simplicity** | 8/10 | Single deployable |
| **Scalability Design** | 7/10 | Well-documented strategy |

**Overall Architecture Score: 75/100**

The architecture is **well-designed on paper** but **poorly implemented**. The modular monolith pattern is appropriate for the team size and domain. Critical gaps: missing port/adapter implementation, no event bus, invalid Prisma schema, missing models. These are fixable without architectural changes.