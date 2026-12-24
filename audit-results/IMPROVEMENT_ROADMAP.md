# Escrow Bazaar — Improvement Roadmap

**Audit Date:** 2026-12-18  
**Scope:** Prioritized improvements based on audit findings across all categories

---

## Prioritization Framework

| Priority | Definition | Timeline |
|----------|------------|----------|
| **P0** | Critical — Blocks deployment, security incident risk, data loss | Immediate (Week 1) |
| **P1** | High — Major functionality broken, significant security gap, CI blocked | Week 1-2 |
| **P2** | Medium — Important engineering improvement, technical debt, scalability | Week 3-4 |
| **P3** | Long-term — Architectural evolution, nice-to-have, future-proofing | Month 2+ |

---

## P0: Critical Issues (Immediate — Week 1)

### P0-01: Fix Prisma Schema Validation Errors
**Problem:** 14 validation errors prevent client generation, migrations, tests  
**Files:** `prisma/schema.prisma` (lines 543, 571, 584 + 11 more)  
**Root Cause:** `@@index` with `where` clause not supported in current Prisma version  
**Fix:** Remove `where` clauses from indexes; use partial indexes via raw SQL migration if needed  
**Models Affected:** `Notification`, `DomainEvent`, `IdempotencyKey`, plus others  
**Estimated Effort:** 4 hours  
**Dependencies:** None  
**Verification:** `npx prisma validate --schema=prisma/schema.prisma` passes

### P0-02: Update All Vulnerable Dependencies
**Problem:** 5 CRITICAL, 8 HIGH CVEs in supply chain  
**Packages:** vite, vitest, tinypool, nodemailer, zod, @fastify/static, deepmerge-ts, effect  
**Fix:** `pnpm update --latest` + test thoroughly; add `.max()` to all Zod collection schemas  
**Critical Updates:**
- `vite` 5.4.21 → 5.4.22+ (RCE in dev server)
- `vitest` 2.1.9 → 2.1.10+ (RCE in UI server)
- `tinypool` 1.1.1 → 2.1.2+ (prototype pollution → RCE)
- `nodemailer` 6.10.1 → 7.0.0+ (SSRF, ReDoS, cert bypass)
- `zod` 3.25.76 → 4.6.6+ (or add `.max()` bounds)
**Estimated Effort:** 8 hours (update + regression testing)  
**Dependencies:** P0-01 (need working build to test)

### P0-03: Implement tRPC Fastify Adapter
**Problem:** API endpoints completely non-functional (placeholder returns static message)  
**File:** `apps/api/src/app/api/server.ts:164-174`  
**Fix:** Replace placeholder with `@trpc/server/adapters/fastify` integration  
```typescript
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
// ...
await server.register(fastifyTRPCPlugin, {
  prefix: '/api/trpc',
  trpcOptions: { router: appRouter, createContext },
});
```
**Estimated Effort:** 4 hours  
**Dependencies:** P0-01 (needs Prisma client)

### P0-04: Fix Frontend Syntax Error
**Problem:** `DealCreatePage.tsx:173` has unclosed JSX span with template literal syntax error  
**Code:** `<span className="...">$'{'}</span>` — should be `<span className="...">$</span>`  
**Fix:** Correct the currency symbol rendering  
**Estimated Effort:** 15 minutes  
**Dependencies:** None

### P0-05: Encrypt MFA Secrets at Rest
**Problem:** `mfaSecret` stored in plaintext in database — full MFA bypass on DB compromise  
**Files:** `prisma/schema.prisma:163`, `apps/api/src/modules/auth/index.ts:331,338,373`  
**Fix:** 
1. Add encryption utility using AES-GCM with key from AWS KMS / env
2. Encrypt before `prisma.user.update({ mfaSecret })`
3. Decrypt only in `verifyMFAToken` call
4. Add migration for existing secrets (if any)
**Estimated Effort:** 6 hours  
**Dependencies:** P0-01 (schema change)

### P0-06: Remove Password Reset Token Logging
**Problem:** `console.log()` exposes reset tokens in production logs  
**File:** `apps/api/src/modules/auth/index.ts:309`  
**Fix:** Delete line; ensure token only sent via email (Resend integration)  
**Estimated Effort:** 15 minutes  
**Dependencies:** None

### P0-07: Create Missing Shared Packages
**Problem:** `packages/ui` and `packages/config` have only package.json — breaks TypeScript/Vitest aliases  
**Fix:** 
- `packages/ui/src/index.ts` — export empty or placeholder components
- `packages/config/eslint.config.js` — flat config for ESLint v9
- `packages/config/tsconfig.json` — shared TypeScript config
**Estimated Effort:** 2 hours  
**Dependencies:** None

### P0-08: Add ESLint Flat Config
**Problem:** ESLint v9 requires `eslint.config.js`; lint pipeline fails  
**File:** `packages/config/eslint.config.js` (new)  
**Fix:** Create flat config with TypeScript, React, import rules  
**Estimated Effort:** 2 hours  
**Dependencies:** P0-07

---

## P1: High Priority (Week 1-2)

### P1-01: Implement Proper RBAC System
**Problem:** Admin check uses `verificationTier === 'BUSINESS'`; no `UserRole` enum in schema  
**Files:** `prisma/schema.prisma`, `apps/api/src/shared/api/middleware.ts:40-45`, `apps/api/src/modules/admin/index.ts:13,216,249`  
**Fix:**
1. Add `UserRole` enum to Prisma: `USER`, `ADMIN`, `MODERATOR`, `SUPPORT`
2. Add `role` field to `User` model (default `USER`)
3. Update `adminMiddleware` to check `user.role === 'ADMIN' || user.role === 'MODERATOR'`
4. Update `adminService` to use `UserRole` enum
**Estimated Effort:** 8 hours  
**Dependencies:** P0-01 (schema change + migration)

### P1-02: Fix Hardcoded `isAdmin = false` in Disputes
**Problem:** Admins cannot message in disputes  
**File:** `apps/api/src/modules/disputes/index.ts:222`  
**Fix:** Use RBAC from P1-01: `const isAdmin = user.role === 'ADMIN' || user.role === 'MODERATOR'`  
**Estimated Effort:** 1 hour  
**Dependencies:** P1-01

### P1-03: Add Missing Prisma Models
**Problem:** Code references models not in schema → runtime errors  
**Missing Models:**
| Model | Fields | Referenced By |
|-------|--------|---------------|
| `NotificationPreference` | userId, emailEnabled, inAppEnabled, pushEnabled | notifications/index.ts |
| `FeeRule` | name, type, value, currency, min/maxAmountCents, appliesTo[], priority, isActive | admin/index.ts |
| `AdminAction` | adminId, action, targetId, targetType, reason | admin/index.ts |
| `PayoutSchedule` | stripeAccountId, scheduledAt, amountCents, status | admin/index.ts |
| `NotificationChannel` enum | EMAIL, IN_APP, PUSH | notifications/index.ts |

**Estimated Effort:** 6 hours  
**Dependencies:** P0-01

### P1-04: Implement tRPC-Level Rate Limiting
**Problem:** Only Fastify-level limiting; no per-procedure limits  
**File:** `apps/api/src/shared/api/middleware.ts:48-51` (placeholder)  
**Fix:** Implement middleware with configurable limits per procedure type:
```typescript
const rateLimitConfigs = {
  auth: { max: 10, windowMs: 60000 },
  payment: { max: 5, windowMs: 60000 },
  mutation: { max: 30, windowMs: 60000 },
  query: { max: 100, windowMs: 60000 },
};
```
**Estimated Effort:** 4 hours  
**Dependencies:** P0-03 (tRPC working)

### P1-05: Queue Emails via BullMQ (Async Notifications)
**Problem:** Synchronous email blocks HTTP response  
**File:** `apps/api/src/modules/notifications/index.ts:71-72`  
**Fix:** 
1. Create `EmailJob` processor in worker
2. `sendEmail` adds job to BullMQ queue instead of direct call
3. Processor calls Resend API
4. Handle retries, dead letter queue
**Estimated Effort:** 8 hours  
**Dependencies:** Worker service setup

### P1-06: Add Zod `.max()` Bounds to All Collection Schemas
**Problem:** DoS via large array/object payloads (zod 3.x vulnerability)  
**Files:** All router files (`deals`, `marketplace`, `disputes`, `users`, `payments`, `admin`)  
**Fix:** Add `.max(N)` to every `z.array()`, `z.set()`, `z.map()`, `z.record()` parsing untrusted input
```typescript
// Before
deliverables: z.array(z.object({...})).min(1),

// After  
deliverables: z.array(z.object({...})).min(1).max(20),
```
**Estimated Effort:** 4 hours  
**Dependencies:** None

### P1-07: Implement Repository Ports (Testability)
**Problem:** Direct Prisma imports prevent mocking; require test database  
**Files:** `shared/kernel/ports/` (new), all module services  
**Fix:** Define interfaces for each repository; implement Prisma adapters
```typescript
// shared/kernel/ports/repositories/DealRepository.ts
export interface DealRepository {
  create(data: CreateDealData): Promise<Deal>;
  findById(id: string): Promise<Deal | null>;
  // ...
}

// modules/deals/adapters/PrismaDealRepository.ts
export class PrismaDealRepository implements DealRepository { ... }
```
**Estimated Effort:** 16 hours (all modules)  
**Dependencies:** P0-01, P1-03

### P1-08: Add Audit Logging for Security Events
**Problem:** `AuditLog` model exists but never used  
**Files:** `prisma/schema.prisma:588`, all modules  
**Fix:** Create `AuditService`; log:
- Auth: login success/failure, MFA events, password changes
- Admin: all adminProcedure calls
- Payments: state changes, webhook events
- Disputes: creation, evidence, resolution
**Estimated Effort:** 8 hours  
**Dependencies:** P1-03 (AdminAction model)

### P1-09: Fix Invitation Token in URL (Referrer Leakage)
**Problem:** Token exposed via Referer header, browser history  
**Files:** `apps/api/src/modules/deals/index.ts:202`, `apps/web/src/pages/DealPage.tsx`  
**Fix:** 
- Option A: POST to `/deal/:id/accept` with token in body
- Option B: Short-lived path-based token `/deal/:id/invite/:token` (no query param)
**Estimated Effort:** 4 hours  
**Dependencies:** P0-03

### P1-10: Verify Agreement Hash on Acceptance
**Problem:** Agreement content could be modified after initial acceptance  
**File:** `apps/api/src/modules/deals/index.ts:267-275`  
**Fix:** Before state transition to `ACCEPTED`, verify stored `agreementHash` matches current agreement content
**Estimated Effort:** 2 hours  
**Dependencies:** P0-03

---

## P2: Medium Priority (Week 3-4)

### P2-01: Implement EventBus for Domain Events
**Problem:** Core architectural principle (event-driven) not implemented  
**Files:** `shared/kernel/events/` (new), all module services  
**Fix:** 
1. Create `EventBus` class with in-memory (dev) / Redis (prod) transport
2. Define domain event types in `shared/kernel/events`
3. Publish from use-cases: `DealCreated`, `AgreementAccepted`, `PaymentAuthorized`, etc.
4. Consumers: notifications, analytics, search indexing
**Estimated Effort:** 16 hours  
**Dependencies:** P1-07 (repository pattern)

### P2-02: Extract Use-Cases from Large Services
**Problem:** `DealService` handles too many responsibilities  
**Files:** `apps/api/src/modules/deals/index.ts` (386 lines)  
**Fix:** Split into:
- `CreateDealUseCase`
- `InviteCounterpartyUseCase`
- `AcceptInvitationUseCase`
- `InitiatePaymentUseCase`
- `SubmitDeliveryUseCase`
- `AcceptDeliveryUseCase`
- `OpenDisputeUseCase`
- `CancelDealUseCase`
**Estimated Effort:** 12 hours  
**Dependencies:** P1-07

### P2-03: Implement Adapter Pattern for Payments
**Problem:** `PaymentService` couples directly to Stripe  
**Files:** `shared/kernel/ports/payments/` (new), `modules/payments/adapters/` (new)  
**Fix:** Define `PaymentProvider` port; `StripeConnectAdapter` implements; enables PayPal later
**Estimated Effort:** 8 hours  
**Dependencies:** P1-07

### P2-04: Add Request Correlation IDs
**Problem:** No trace context propagation through layers  
**Files:** `apps/api/src/shared/api/context.ts`, `context.ts`, all services  
**Fix:** Generate correlation ID at API entry; pass through context; include in all logs
**Estimated Effort:** 4 hours  
**Dependencies:** P0-03

### P2-05: Implement API Versioning Strategy
**Problem:** Documented but not implemented  
**Files:** `apps/api/src/shared/api/router.ts`  
**Fix:** Namespace-based: `/api/trpc/v1/...`, `/api/trpc/v2/...` with router merging
**Estimated Effort:** 4 hours  
**Dependencies:** P0-03

### P2-06: Add Circuit Breaker for External APIs
**Problem:** No resilience for Stripe, Resend, other providers  
**Files:** `shared/infrastructure/http/` (new), `PaymentService`, `NotificationsService`  
**Fix:** Implement circuit breaker pattern (open/half-open/closed) with metrics
**Estimated Effort:** 8 hours  
**Dependencies:** P2-03

### P2-07: Implement Caching Layer
**Problem:** Redis infrastructure exists but unused for caching  
**Files:** `shared/infrastructure/cache/index.ts`, modules  
**Fix:** Cache:
- Categories (5 min TTL)
- Listings search results (1 min TTL)
- User profiles (5 min TTL)
- Verification limits (10 min TTL)
**Estimated Effort:** 6 hours  
**Dependencies:** P1-07

### P2-08: Database Migration Strategy
**Problem:** No migration files; `db:migrate:deploy` in CI but nothing to deploy  
**Files:** `prisma/migrations/` (missing)  
**Fix:** 
1. `pnpm db:migrate dev --name init` (after schema fixes)
2. Review generated migration
3. Add to CI pipeline
4. Document rollback procedure
**Estimated Effort:** 4 hours  
**Dependencies:** P0-01, P1-03

### P2-09: Add HaveIBeenPwned Password Check
**Problem:** Documented in threat model but not implemented  
**Files:** `apps/api/src/modules/auth/index.ts`, `router.ts`  
**Fix:** Integrate HaveIBeenPwned API on password set/change; reject compromised passwords
**Estimated Effort:** 4 hours  
**Dependencies:** P0-03

### P2-10: Dead Letter Queue for Failed Webhooks
**Problem:** Failed webhooks lost; no retry visibility  
**Files:** `apps/api/src/app/api/server.ts:180-208`  
**Fix:** Store failed webhook events in `WebhookEvent` table; retry with exponential backoff; alert on DLQ growth
**Estimated Effort:** 6 hours  
**Dependencies:** P0-03

---

## P3: Long-term Enhancements (Month 2+)

### P3-01: Extract Worker Service
**Problem:** Background jobs run in API process (or not at all)  
**Files:** `apps/api/src/app/worker/` (new)  
**Fix:** Separate BullMQ worker process; horizontal scaling independent of API
**Estimated Effort:** 16 hours  
**Dependencies:** P1-05, P2-01

### P3-02: Service Extraction Evaluation
**Problem:** Modular monolith may need decomposition at scale  
**Candidates:** Payments, Notifications, Marketplace  
**Criteria:** Team size > 8, deployment independence needed, different scaling profiles
**Estimated Effort:** Ongoing evaluation

### P3-03: GraphQL Gateway for Multiple Clients
**Problem:** tRPC ties frontend to backend types  
**Use Case:** Mobile app, partner integrations, public API  
**Fix:** Add GraphQL layer (Pothos/TypeGraphQL) over tRPC/use-cases
**Estimated Effort:** 40 hours

### P3-04: Event Sourcing for Financial Audit Trail
**Problem:** Current ledger is current-state; event sourcing gives full history  
**Use Case:** Regulatory compliance, dispute resolution, debugging
**Fix:** Store all state changes as immutable events; project to read models
**Estimated Effort:** 80 hours

### P3-05: Penetration Testing Program
**Problem:** No automated security testing in CI  
**Fix:** 
- SAST: Semgrep in CI (already have skill)
- DAST: OWASP ZAP or StackHawk on preview deployments
- Dependency scanning: Dependabot + Snyk (configured)
- Annual third-party pentest
**Estimated Effort:** 16 hours setup + ongoing

### P3-06: Bug Bounty Program
**Problem:** No external security validation  
**Fix:** Launch on HackerOne/Intigriti post-MVP; define scope, rewards, SLAs
**Estimated Effort:** 8 hours setup + budget

### P3-07: Zero-Trust Network (Service Mesh)
**Problem:** Current VPC segmentation basic  
**Use Case:** Microservices extraction, compliance
**Fix:** Istio/Linkerd for mTLS, traffic policies, observability
**Estimated Effort:** 40 hours

### P3-08: Hardware Security Module (HSM)
**Problem:** KMS used for keys; HSM for higher assurance  
**Use Case:** PCI DSS level 1, regulatory requirements
**Fix:** AWS CloudHSM or Azure Dedicated HSM for signing keys
**Estimated Effort:** 24 hours + cost

### P3-09: Automated Accessibility Testing
**Problem:** No a11y validation in CI  
**Fix:** axe-core in Playwright tests; CI gate on violations
**Estimated Effort:** 8 hours

### P3-10: Visual Regression Testing
**Problem:** No UI regression detection  
**Fix:** Chromatic or Percy for component visual diffs
**Estimated Effort:** 8 hours

---

## Effort Summary

| Priority | Items | Total Hours | Weeks (1 dev) |
|----------|-------|-------------|---------------|
| **P0** | 8 | 38.5 | 1 |
| **P1** | 10 | 61 | 1.5 |
| **P2** | 10 | 76 | 2 |
| **P3** | 10 | 240+ | 6+ |
| **Total** | 38 | 415+ | 10.5+ |

---

## Dependency Graph

```
P0-01 (Prisma Schema)
    ├── P0-02 (Deps) ──┐
    ├── P0-03 (tRPC)   ├── P1-04 (Rate Limit)
    ├── P0-05 (MFA)    ├── P1-06 (Zod bounds)
    ├── P0-07 (Pkgs)   ├── P1-07 (Ports)
    └── P0-08 (ESLint) ├── P1-08 (Audit Log)
                       ├── P2-01 (EventBus)
                       ├── P2-02 (UseCases)
                       └── P2-03 (Payment Adapter)

P1-01 (RBAC) ──→ P1-02 (isAdmin fix)
P1-03 (Models) ──→ P1-08 (Audit Log), P2-08 (Migrations)
P1-05 (BullMQ) ──→ P3-01 (Worker Service)
P1-09 (Token URL) ──→ Frontend changes
```

---

## Quick Wins (Under 2 Hours Each)

1. **Fix `DealCreatePage.tsx` syntax error** — 15 min
2. **Remove password reset token logging** — 15 min
3. **Fix `ForbiddenError` error code** — 30 min
4. **Add `.max(100)` to Zod array schemas** — 1 hour
5. **Create minimal `packages/ui/src/index.ts`** — 30 min
6. **Create minimal `packages/config/eslint.config.js`** — 1 hour
7. **Fix TypeScript project references** — 1 hour
8. **Add `UserRole` enum to Prisma** — 30 min (with migration)

---

## Recommended Team Allocation

| Week | Focus | Team Members |
|------|-------|--------------|
| 1 | P0 all + P1-01, P1-03, P1-06 | 2 backend, 1 frontend |
| 2 | P1-02, P1-04, P1-07, P1-09, P1-10 | 2 backend |
| 3 | P1-05, P1-08, P2-04, P2-05, P2-08 | 2 backend, 1 DevOps |
| 4 | P2-01, P2-02, P2-03, P2-06, P2-07 | 2 backend |
| 5+ | P3 items based on business priority | As needed |

---

## Success Criteria

| Milestone | Criteria |
|-----------|----------|
| **Week 1 Complete** | CI pipeline green (lint, typecheck, test, build); Prisma valid; tRPC working; no CRITICAL vulns |
| **Week 2 Complete** | RBAC implemented; all missing models added; rate limiting on procedures; async emails |
| **Week 3 Complete** | Repository ports for all modules; audit logging; caching; migrations working |
| **Week 4 Complete** | EventBus implemented; use-cases extracted; payment adapter; circuit breaker |
| **Month 2** | Worker service separated; penetration testing in CI; documentation updated |

---

## Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Prisma migration data loss | Low | High | Backup before migrate; test on staging |
| Dependency updates break APIs | Medium | High | Update one major version at a time; test thoroughly |
| RBAC migration locks users out | Low | High | Default all existing users to `USER` role; manual admin promotion |
| EventBus performance overhead | Low | Medium | Benchmark; use Redis streams for production |
| Team velocity overestimation | High | Medium | Add 50% buffer; prioritize ruthlessly |