# ADR-002: Version 2 Blueprint — Live MCA Master Data Enrichment

- **Status:** Proposed (**Version 2** — NOT built or deployed in V1)
- **Date:** 2027-01-01
- **Aligned With:** [ARCHITECTURE.md](../../ARCHITECTURE.md) — Version 2 Target Blueprint

---

## Context

**V1 (Live Today)** proves **structural validity** and decodes embedded MCA metadata (`listing`, `NIC`, `State/RoC`, `year`, `company class`, `serial`) 100% client-side.

**V2 (Planned Future Milestone)** adds **I/O-bound live MCA Master Data enrichment**:
- Current status (*Active*, *Strike Off*, *Under Liquidation*, *Dormant*, *Amalgamated*)
- Legal company name, registered office address, paid-up capital, directors, and charge summaries
- Persistent team audit trails and metered B2B API keys

## Proposed V2 Architecture

```mermaid
flowchart LR
    Browser[V1 Static UI + src/core/cin-engine/] -->|Valid, deduped IDs only| API[Fastify 5 API Gateway]
    API --> Valkey[(Valkey / Redis<br/>TTL Cache + Lua Quota)]
    API --> BullMQ[[BullMQ Async Queue]]
    API --> PG[(PostgreSQL + Drizzle<br/>UUIDv7 + Audit Trails)]
    BullMQ --> MCA[Licensed MCA Data Provider]
    BullMQ --> PG
    BullMQ --> R2[(Cloudflare R2<br/>Signed Bulk Exports)]
    API -.-> Pino[Pino Structured Logs]
```

## Non-Goals in V1

Zero backend packages (`fastify`, `bullmq`, `ioredis`, `postgres`, `drizzle-orm`, `pino`, R2 SDKs) or TanStack Query are installed in V1. V2 begins only as an explicitly approved milestone once live MCA API enrichment enters scope.

## Compliance Guardrails for V2

- Use licensed / official MCA Master Data feeds only — never bypass CAPTCHAs or scrape restricted portals.
- Reuse `src/core/cin-engine/` client-side so malformed and duplicate identifiers never consume paid API quota.
- Enforce per-tenant auth, rate limiting, and bounded spreadsheet retention TTLs.
