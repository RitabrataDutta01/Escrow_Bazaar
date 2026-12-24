# Escrow Bazaar (Escrow Pigeon) — Comprehensive Engineering Audit Report

**Audit Date:** 2026-12-18  
**Auditor:** Senior Engineering Audit Team (Simulated)  
**Repository:** `/home/ritabratadutta/Projects/Escrow_Bazaar`  
**Branch:** main  
**Commit:** 4c45961 (chore: add CLAUDE.md with project instructions)

---

## Executive Summary

Escrow Bazaar (branded as "Escrow Pigeon") is a **centralized escrow platform for secure peer-to-peer service transactions** built with a modular monolith architecture. The project demonstrates **strong architectural vision** with comprehensive documentation, domain-driven design patterns, and a well-structured codebase. However, it is in **early development (v0.1.0, planning phase)** with significant gaps between the documented architecture and actual implementation.

### Overall Engineering Score: **58/100**

| Category | Weight | Score | Weighted |
|----------|--------|-------|----------|
| Architecture | 15% | 75 | 11.25 |
| Code Quality & Maintainability | 15% | 60 | 9.0 |
| **Security** | **20%** | **45** | **9.0** |
| Database & Data Integrity | 10% | 70 | 7.0 |
| API & Backend Design | 10% | 65 | 6.5 |
| Testing & QA | 10% | 30 | 3.0 |
| Performance & Scalability | 5% | 60 | 3.0 |
| DevOps & Production Readiness | 10% | 55 | 5.5 |
| Documentation | 5% | 85 | 4.25 |
| **Total** | **100%** |  | **58.5** |

---

## Project Overview

### Purpose
A managed escrow service where funds are held via Stripe Connect until both parties confirm delivery and acceptance. Key differentiator: traditional escrow for digital services (not crypto), SAQ A PCI compliance, no wallet required.

### Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **API** | Fastify + tRPC | 5.x / 11.x |
| **Frontend** | React + Vite + TanStack Router/Query | 19 / 6.x / 1.x / 5.x |
| **Database** | PostgreSQL + Prisma ORM | 16 / 6.x |
| **Auth** | Lucia Auth (session cookies, Argon2, MFA) | 3.x |
| **Payments** | Stripe Connect (Express + Standard) | 17.x |
| **Queue** | BullMQ (Redis) | 5.x |
| **Storage** | S3-compatible (MinIO dev, AWS S3 prod) | — |
| **Infra** | Fly.io (primary), Docker Compose (local) | — |
| **Observability** | Sentry + OpenTelemetry + PostHog | — |

### High-Level Architecture

**Modular Monolith** with clear internal boundaries:
- `modules/auth` — Authentication & sessions (Lucia + Argon2id + TOTP)
- `modules/users` — User profiles, verification tiers, settings
- `modules/deals` — Core escrow domain (state machine, agreements, milestones)
- `modules/payments` — Stripe Connect adapter (PaymentIntents, webhooks, transfers)
- `modules/marketplace` — Listings, categories, search, reviews
- `modules/disputes` — Dispute resolution workflow
- `modules/admin` — Platform administration, analytics, fee rules
- `modules/notifications` — Cross-cutting notification delivery

**Communication Rules:**
- No direct cross-module imports (enforced by ESLint)
- Communicate via domain events (`EventBus.publish()`)
- Shared kernel only for primitives (value objects, entities, errors, utils)
- Use-cases are entry points; ports define contracts; adapters implement ports

### Major Components

1. **Authentication Module** — Session-based with Argon2id, TOTP MFA, email verification, password reset
2. **Deals Module** — Complete escrow lifecycle: draft → invited → accepted → payment → in_progress → delivered → completed
3. **Payments Module** — Stripe Connect Express accounts, manual capture (escrow hold), application fees, webhook handling
4. **Disputes Module** — Evidence submission, reviewer assignment, resolution with fund movement
5. **Marketplace Module** — Service listings with search, categories, reviews
6. **Frontend** — React 19 with TanStack Router (type-safe), React Query, Radix UI, Tailwind CSS

---

## Category-Wise Scores & Reasoning

### 1. Architecture: 75/100
**Strengths:**
- Clear modular monolith structure with well-defined boundaries
- Domain-driven design with value objects, entities, aggregates
- Event-driven internal communication (domain events)
- Port/adapter pattern for external dependencies (payment providers, email, storage)
- Comprehensive architecture documentation (`SYSTEM_ARCHITECTURE.md`)

**Weaknesses:**
- Module boundary enforcement incomplete (no ESLint config exists to enforce `no-restricted-imports`)
- Event bus implementation not found in codebase (referenced in docs but not implemented)
- Some modules import Prisma directly instead of using repository ports
- Configuration schema references `UserRole` enum not in Prisma schema

### 2. Code Quality & Maintainability: 60/100
**Strengths:**
- Strong TypeScript usage with Zod for runtime validation
- Well-structured value objects (Money, Email, Currency, Percentage, AgreementHash)
- Consistent error hierarchy (`AppError` with `ValidationError`, `NotFoundError`, etc.)
- Result type for functional error handling
- Good separation of concerns in tRPC procedures (public/protected/admin)

**Weaknesses:**
- **Syntax error in `DealCreatePage.tsx:173`** — unclosed JSX span with template literal syntax bug
- Missing ESLint configuration (v9 flat config required but none exists)
- Prisma schema validation failures (14 errors - invalid index syntax with `where` clauses)
- UI package has no source files (only package.json)
- Config package empty (only package.json)
- Several `any` types in service layer
- Dead code paths (e.g., `isAdmin = false` hardcoded in disputes service)

### 3. Security: 45/100 ⚠️ **CRITICAL CONCERNS**
**Strengths:**
- Argon2id password hashing with strong parameters (memoryCost: 19456, timeCost: 2)
- TOTP MFA with recovery codes
- Secure session cookies (HttpOnly, SameSite=Lax, Secure in prod)
- Stripe webhook signature verification
- Idempotency keys for payments/payouts
- No PAN handling (PCI SAQ A scope reduction)
- Comprehensive threat model documentation (`SECURITY_AND_THREAT_MODEL.md`)

**Critical Vulnerabilities:**
1. **Dependency vulnerabilities (Semgrep/Supply Chain):**
   - `nodemailer@6.10.1` — 8 CVEs including SSRF, ReDoS, prototype pollution, cert validation bypass
   - `vite@5.4.21` / `vitest@2.1.9` — Critical RCE via path traversal in dev server
   - `tinypool@1.1.1` — Prototype pollution → RCE in Vitest workers
   - `zod@3.25.76` — Unbounded resource allocation (DoS via large arrays)
   - `@fastify/static@9.3.0` — Path traversal

2. **Prisma schema invalid** — Cannot generate client, migrations cannot run
3. **MFA secrets stored in plaintext** — `mfaSecret` field in User model not encrypted
4. **No rate limiting on tRPC procedures** — Only Fastify-level (placeholder middleware)
5. **Admin check uses `verificationTier === 'BUSINESS'`** — Not a proper RBAC system
6. **Hardcoded `isAdmin = false`** in disputes service
7. **No CSP nonce/hash for inline scripts** — Development CSP allows `'unsafe-inline'`
8. **Password reset tokens logged to console** — `console.log()` in production code path

### 4. Database & Data Integrity: 70/100
**Strengths:**
- BigInt for monetary amounts (no floating point)
- Comprehensive enum usage for state machines
- `@@constraint` for business rules (different_parties, valid_party)
- Soft deletes with `deletedAt` pattern
- Ledger entries with `balanceAfterCents` for audit trail
- Idempotency keys on payments and payouts
- Proper indexes on foreign keys and query patterns

**Weaknesses:**
- **Prisma schema has 14 validation errors** — `@@index` with `where` clause not supported in current Prisma version
- Missing `UserRole` enum (referenced in admin service but not in schema)
- Missing `NotificationPreference` and `NotificationChannel` models (referenced in notifications service)
- Missing `FeeRule`, `AdminAction`, `PayoutSchedule` models (referenced in admin service)
- RLS policies documented but not implemented in migrations
- No migration files present (only schema.prisma)

### 5. API & Backend Design: 65/100
**Strengths:**
- tRPC provides end-to-end type safety
- Zod input validation on all procedures
- Consistent error formatting with codes
- Proper HTTP status codes via TRPCError
- Well-structured webhook handling with idempotency
- Health endpoint with DB check

**Weaknesses:**
- tRPC endpoint in server.ts is a **placeholder** — not using `@trpc/server/adapters/fastify`
- No request/response logging middleware with correlation IDs
- Webhook handlers lack structured error responses
- Some procedures missing authorization checks (e.g., `getDealInvitation` is public)
- Payment webhook handler uses `server.stripe` (type-unsafe cast)

### 6. Testing & QA: 30/100 ⚠️ **MAJOR GAP**
**Strengths:**
- Vitest configured with 80% coverage thresholds
- Unit tests for auth module (password hashing, MFA, value objects)
- Test utilities with mock factories
- Playwright configured for E2E

**Critical Gaps:**
- **Tests fail to run** — missing `packages/ui/tsconfig.json` breaks API tests
- **Only 1 test file exists** (`auth.test.ts`)
- **Zero integration tests** — no API endpoint tests, no database tests
- **Zero E2E tests** — Playwright config exists but no test files
- No mock strategy for Prisma, Stripe, Redis in tests
- CI test job will fail due to missing Prisma schema validation

### 7. Performance & Scalability: 60/100
**Strengths:**
- Connection pooling via Prisma
- Redis for sessions, rate limiting, caching
- BullMQ for background jobs
- Pagination on all list endpoints
- Database indexes on query patterns

**Concerns:**
- N+1 query risks in some service methods (e.g., `getDeal` includes multiple relations)
- No query complexity limits on Zod array schemas (DoS via large payloads)
- No caching strategy implemented (cache infrastructure exists but unused)
- Synchronous email sending in notification service (blocks request)

### 8. DevOps & Production Readiness: 55/100
**Strengths:**
- Comprehensive CI/CD pipeline (lint, typecheck, test, build, security scan, deploy)
- Docker Compose for local development (Postgres, Redis, MinIO, Mailpit)
- GitHub Actions with proper concurrency control
- Structured logging (JSON with trace IDs)
- Health check endpoint
- Disaster recovery plan documented

**Gaps:**
- No ESLint config (pipeline lint step will fail)
- No Terraform/Kubernetes configs in repo (referenced but absent)
- No `.env.example` file
- Secrets management references AWS Secrets Manager but no local dev equivalent
- No database migration strategy in CI (uses `migrate deploy` but no migrations exist)
- Preview/deploy steps are placeholders

### 9. Documentation: 85/100
**Strengths:**
- Exceptional documentation suite (10 detailed markdown files)
- `SYSTEM_ARCHITECTURE.md` — comprehensive with diagrams
- `SECURITY_AND_THREAT_MODEL.md` — STRIDE threat model with mitigations
- `DATABASE_DESIGN.md` — schema, RLS, invariants
- `PAYMENTS_AND_COMPLIANCE.md` — Stripe flows, fees, fraud controls
- `API_SPECIFICATION.md` — tRPC procedures, schemas
- `IMPLEMENTATION_ROADMAP.md` — phased delivery plan
- `PRODUCT_REQUIREMENTS.md` — user stories, state machines

**Minor Issues:**
- Some docs reference implementation details not yet built (RLS, event bus)
- No API documentation generated from tRPC (OpenAPI/Swagger placeholder only)

---

## Critical Findings

### 🔴 CRITICAL (Must Fix Before Any Deployment)

| ID | Finding | File/Location | Evidence |
|----|---------|---------------|----------|
| CRIT-01 | **Prisma schema invalid — 14 validation errors** | `prisma/schema.prisma` | `@@index` with `where` clause not supported; blocks client generation, migrations, tests |
| CRIT-02 | **Critical dependency vulnerabilities** | `pnpm-lock.yaml` | 5 CRITICAL: vite/tinypool RCE, nodemailer SSRF/ReDoS, zod DoS; 8 HIGH |
| CRIT-03 | **tRPC endpoint not implemented** | `apps/api/src/app/api/server.ts:164-174` | Placeholder returns `{ message: 'tRPC endpoint - use @trpc/server/adapters/fastify' }` |
| CRIT-04 | **Syntax error in frontend** | `apps/web/src/pages/DealCreatePage.tsx:173` | `<span className="...">$'{'}</span>` — unclosed tag, template literal syntax error |
| CRIT-05 | **Tests cannot run** | `apps/api/src/test/setup.ts:43` | References `packages/ui/tsconfig.json` which doesn't exist |
| CRIT-06 | **Password reset token logged** | `apps/api/src/modules/auth/index.ts:309` | `console.log(\`Password reset token for ${email}: ${token}\`)` |
| CRIT-07 | **MFA secrets stored unencrypted** | `prisma/schema.prisma:163` | `mfaSecret String?` — no encryption at rest |

### 🟠 HIGH (Significant Risk)

| ID | Finding | File/Location | Evidence |
|----|---------|---------------|----------|
| HIGH-01 | **No ESLint configuration** | Root, apps/*, packages/* | ESLint v9 requires `eslint.config.js`; lint pipeline fails |
| HIGH-02 | **Admin authorization uses verificationTier** | `apps/api/src/shared/api/middleware.ts:40-45` | `user.verificationTier !== 'BUSINESS'` — not RBAC |
| HIGH-03 | **Hardcoded `isAdmin = false`** | `apps/api/src/modules/disputes/index.ts:222` | Admin check always false; dispute messaging broken for admins |
| HIGH-04 | **Missing Prisma models** | `apps/api/src/modules/notifications/index.ts`, `admin/index.ts` | `NotificationPreference`, `NotificationChannel`, `FeeRule`, `AdminAction`, `PayoutSchedule` referenced but not in schema |
| HIGH-05 | **No rate limiting on tRPC procedures** | `apps/api/src/shared/api/middleware.ts:48-51` | Placeholder middleware returns `next()` without limiting |
| HIGH-06 | **Synchronous email in request path** | `apps/api/src/modules/notifications/index.ts:71-72` | `await this.sendEmail(notification)` blocks HTTP response |
| HIGH-07 | **Public deal invitation endpoint** | `apps/api/src/modules/deals/router.ts:85-89` | `getDealInvitation` is `publicProcedure` — exposes deal details via token |
| HIGH-08 | **Zod schemas missing `.max()` bounds** | Multiple routers | Array/object schemas unbounded — DoS via large payloads (zod 3.x vulnerability) |

### 🟡 MEDIUM (Engineering Weaknesses)

| ID | Finding | File/Location | Evidence |
|----|---------|---------------|----------|
| MED-01 | **Event bus not implemented** | `docs/SYSTEM_ARCHITECTURE.md` vs code | Referenced in architecture but no `EventBus` class found |
| MED-02 | **Direct Prisma imports in modules** | `apps/api/src/modules/*/index.ts` | Modules import `prisma` directly instead of repository ports |
| MED-03 | **UI package empty** | `packages/ui/` | Only package.json exists; no components |
| MED-04 | **Config package empty** | `packages/config/` | Only package.json exists; no shared configs |
| MED-05 | **No pnpm-workspace.yaml** | Root | Uses `workspaces` in package.json (not supported by pnpm) |
| MED-06 | **Inconsistent error codes** | `packages/shared/src/shared/kernel/errors/index.ts:67` | `ForbiddenError` uses `UNAUTHORIZED` code instead of `FORBIDDEN` |
| MED-07 | **No API versioning strategy** | `docs/API_SPECIFICATION.md` | Documented but not implemented in router |

### 🟢 LOW / INFORMATIONAL

| ID | Finding | File/Location |
|----|---------|---------------|
| LOW-01 | `crypto` package deprecated (use Node built-in) | `apps/api/package.json:34` |
| LOW-02 | `lucia` deprecated (v3 is maintenance mode) | `apps/api/package.json:37` |
| LOW-03 | Multiple outdated dependencies | All package.json files |
| LOW-04 | No `.env.example` file | Root |
| LOW-05 | Console.log in production code paths | Multiple files |

---

## Major Strengths

1. **Exceptional Documentation** — Comprehensive, well-structured, cross-referenced docs covering architecture, security, database, payments, API, and roadmap
2. **Strong Architectural Vision** — Modular monolith with DDD, event-driven, port/adapter patterns clearly articulated
3. **Type Safety End-to-End** — tRPC + Zod + TypeScript + Prisma provides full-stack type safety
4. **Domain Modeling** — Well-designed value objects (Money, Email, Currency, Percentage, AgreementHash) with business logic encapsulation
5. **Security-First Mindset** — Detailed threat model, PCI SAQ A scope reduction, comprehensive security controls documented
6. **Financial Data Integrity** — BigInt for cents, ledger entries with balance tracking, idempotency keys, state machine enums
7. **Modern Frontend Stack** — React 19, TanStack Router (type-safe), React Query, Radix UI, Tailwind CSS 4

---

## Major Weaknesses

1. **Implementation Gaps** — Significant divergence between documented architecture and actual code (event bus, RLS, repository ports, admin models)
2. **Broken Build/Test Pipeline** — Prisma schema invalid, ESLint missing, tests failing, syntax errors
3. **Critical Security Vulnerabilities** — Multiple CRITICAL/HIGH CVEs in dependencies; MFA secrets unencrypted; password reset tokens logged
4. **Incomplete Payment Integration** — tRPC adapter not wired; webhook handler type-unsafe; placeholder endpoints
5. **Minimal Test Coverage** — Only unit tests for auth; no integration, API, or E2E tests
6. **Missing Infrastructure** — No Terraform, no Kubernetes configs, no `.env.example`, empty shared packages

---

## Production Readiness Assessment

**NOT PRODUCTION READY**

| Readiness Dimension | Status |
|---------------------|--------|
| **Code Compiles** | ❌ No (Prisma invalid, syntax errors, type errors) |
| **Tests Pass** | ❌ No (tests fail to run, minimal coverage) |
| **Security Baseline** | ❌ No (CRITICAL vulns, unencrypted secrets, logged tokens) |
| **Deployable** | ❌ No (no infra configs, broken build) |
| **Observable** | ⚠️ Partial (logging structured, but no metrics/traces implemented) |
| **Recoverable** | ⚠️ Documented but untested (no migrations, no backup verification) |

**Estimated Effort to Production-Ready:** 6-8 weeks for a small team

---

## Overall Engineering Verdict

| Dimension | Verdict |
|-----------|---------|
| **Technically Sound?** | ❌ No — broken build, invalid schema, syntax errors |
| **Architecture Appropriate?** | ✅ Yes — modular monolith fits team size and domain |
| **Secure Enough?** | ❌ No — critical vulnerabilities, missing basic controls |
| **Maintainable?** | ⚠️ Partial — good patterns but implementation incomplete |
| **Testing Adequate?** | ❌ No — negligible coverage, broken test setup |
| **Operationally Reliable?** | ❌ No — not deployable, no infra as code |
| **Portfolio Ready?** | ⚠️ **Acceptable with limitations** — strong docs/architecture demonstrate senior thinking; code quality issues would be questioned |
| **Internship Evaluation Ready?** | ⚠️ **Acceptable with limitations** — shows architectural maturity; implementation gaps expected for student project |
| **Production Ready?** | ❌ **Not ready** — requires significant implementation work |

---

## Immediate Next Steps (Priority Order)

1. **Fix Prisma schema** — Remove invalid `@@index` with `where` clauses; add missing models
2. **Update all dependencies** — Resolve CRITICAL/HIGH CVEs (especially vite, tinypool, nodemailer, zod)
3. **Implement tRPC Fastify adapter** — Replace placeholder endpoint
4. **Fix syntax error** — `DealCreatePage.tsx:173`
5. **Add ESLint config** — Flat config for v9
6. **Encrypt MFA secrets** — Application-level encryption for `mfaSecret` field
7. **Remove console.log** — Password reset token logging
8. **Create missing Prisma models** — NotificationPreference, FeeRule, AdminAction, etc.
9. **Implement repository ports** — Abstract Prisma behind interfaces
10. **Add integration tests** — API endpoint tests with test database