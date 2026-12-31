---
title: API endpoints
description: All paths a generated API can have, apart from your entities.
---

Entity paths are described in [Using the REST API](/project/rest-api/) and [Entity features](/guides/entity-features/). These come on top of them. Most exist only when you use the feature.

| Path | Purpose | Who |
|---|---|---|
| `GET /api/health/live`, `/ready` | health checks | anyone |
| `GET /api/docs` | interactive documentation, not in production | anyone |
| `GET /api/admin/policies` | the policy matrix | administrators |
| `POST /api/admin/policies/simulate` | what a set of roles may do | administrators |
| `GET /api/admin/audit` | the audit log | administrators |
| `GET /api/admin/status`, `.../status/stream` | live status (single tenancy) | administrators |
| `GET /api/admin/usage` | request counts (with `observability.metering`) | administrators |
| `GET`, `POST /api/admin/access-rules`, `PUT`, `DELETE .../{id}` | [access rules](/guides/access-policies/#rules-while-the-application-runs) (single tenancy, with `security.accessRules`) | administrators |
| `GET /api/admin/jobs`, `.../{name}/runs`, `POST .../{name}/run` | [scheduled jobs](/guides/scheduled-jobs/) (single tenancy, with `jobs: true`) | administrators |
| `POST /api/jobs/run-due` | run what is due, for an outside scheduler | holder of `JOBS_TRIGGER_TOKEN` |

In fullstack mode:

| Path | Purpose | Who |
|---|---|---|
| `GET /api/account` | the caller's roles and permissions | signed in |
| `GET /api/account/tenants` | the caller's tenants, in multi-tenant projects | signed in |

With the built-in sign-in, which is fullstack mode with `auth.mode: jwt`:

| Path | Purpose | Who |
|---|---|---|
| `POST /api/auth/login` | sign in | anyone |
| `POST /api/auth/refresh` | get a new access token | holder of the cookie |
| `POST /api/auth/logout` | end the session | holder of the cookie |

With tenants:

| Path | Purpose | Who |
|---|---|---|
| `GET`, `POST /api/platform/tenants` | list and create tenants | platform administrators |
| `GET`, `PATCH /api/platform/tenants/{id}` | read and change one | platform administrators |
| `GET`, `PUT .../{id}/quotas` | limits | platform administrators |
| `GET .../{id}/members` | members | platform administrators |
| `PUT`, `DELETE .../{id}/members/{subject}` | add, change or remove a member | platform administrators |
| `GET /api/platform/status`, `.../status/stream` | live status | platform administrators |
| `GET /api/platform/usage` | request counts for every tenant (with `observability.metering`) | platform administrators |
| `GET`, `POST /api/platform/access-rules`, `PUT`, `DELETE .../{id}` | [access rules](/guides/access-policies/#rules-while-the-application-runs) | platform administrators |
| `GET /api/platform/jobs`, `.../{name}/runs`, `POST .../{name}/run` | [scheduled jobs](/guides/scheduled-jobs/) | platform administrators |
| `GET /api/{resource}/federated?tenants=a,b` | read a `@Federated` entity across the named tenants | platform administrators (`platform:federated`) |
| `POST /api/{resource}/broadcast` | [save one record in many tenants](/guides/multi-tenancy/#save-one-record-in-many-tenants-broadcasts) | platform administrators (`platform:broadcast`) |
| `GET /api/platform/broadcasts`, `.../{id}`, `.../{id}/deliveries`, `POST .../{id}/retry` | results of broadcasts | platform administrators |

With other features:

| Path | Feature |
|---|---|
| `GET /api/<entity>/aggregate` | [aggregates](/project/rest-api/#aggregates) |
| `POST /api/<entity>/bulk`, `POST /api/<entity>/bulk-delete` | [bulk changes](/project/rest-api/#bulk-changes) |
| `PATCH`, `PUT /api/<entity>/bulk`, `POST /api/<entity>/bulk-transition` | [changing many records](/guides/record-tools/#changing-many-records) |
| `GET /api/<entity>/export`, `.../autocomplete`, `.../check-unique` | [record tools](/guides/record-tools/) |
| `POST /api/<entity>/{id}/clone`, `.../anonymize`; `GET .../impact`, `.../timeline` | [record tools](/guides/record-tools/) |
| `GET /api/<entity>/trends`, `GET /api/<entity>/pivot` | [reports](/guides/record-tools/#reports) |
| `GET /api/sync` | [changes for offline clients](/guides/offline/) |
| `POST /api/ask` | [questions in plain language](/guides/questions/) |
| `GET /api/<entity>/search` | [search](/guides/search/) |
| `POST /api/graphql` | [GraphQL](/guides/graphql/) |
| `GET /api/events` | [live events over SSE](/guides/events/#live-updates-over-sse) |
| `POST /api/events/tickets`, `/api/events/ws` | [live events over WebSocket](/guides/events/#live-updates-over-websocket) |

Behind a gateway, the health check of a service is at `/api/services/<service>/health/ready`, its admin endpoints are under `/api/services/<service>/admin/`, and `/api/docs` is not reachable.

Metrics are not here on purpose. They have [their own port](/guides/observability/).
