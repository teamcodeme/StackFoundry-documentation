---
title: What works today
description: Supported, partly supported and planned features, as of phase 5.
---

This page describes the `development` branch on 26 December 2026 (commit `fbd269d`), during phase 5 of the [roadmap](/about/roadmap/). "Works" means StackFoundry generates it and the repository's own CI tests it.

To check your own project, run `stackfoundry inspect --format human`. The CLI is the final word if it disagrees with this page.

## Stacks

| Area | Works | Not yet |
|---|---|---|
| Backend | NestJS (native) | Go, Java, Python, Laravel; go-duck and JHipster as providers |
| Web app | Angular, React with Vite, Next.js (all native) | CRUDForge as a provider |
| Database | PostgreSQL; MongoDB for `@Document` entities | other relational databases |
| Deployment | Docker Compose, Kubernetes with Helm | serverless, OpenShift, Docker Swarm |

## Features on NestJS

| Feature | Works | Limits |
|---|---|---|
| REST API with filters, sorting and paging | yes | |
| Sign-in: `jwt`, `keycloak`, `oidc` | yes | `local` sessions are planned |
| Access policies by role, row and field | yes | field policies cover plain fields, not relationships |
| Tenancy: `single`, `shared`, `schema`, `database` | yes | `hybrid` and federation are planned |
| Audit, soft delete, drafts, read receipts, archive and active flags | yes | |
| Optimistic locking with `@Version` | yes | |
| Cache: Redis or Valkey | yes | |
| Change events: NATS or MQTT | yes | tenancy single or shared; Kafka is planned |
| Event consumers and sagas | yes | need messaging |
| Search: Elasticsearch | yes | tenancy single or shared |
| GraphQL | read-only | tenancy single or shared |
| gRPC | read-only | tenancy single or shared; not on Kubernetes or behind the gateway |
| MongoDB documents | yes | `mode: api`, tenancy single or shared; [more limits](/guides/mongodb/#limits) |
| Metrics, alert rules, tracing | yes | tracing is off by default |
| Gateway with several services | yes | `mode: api`, Keycloak or OIDC, single tenancy |
| Standby database and cluster-loss drill | yes | |
| Embedded entities (`@Embed`) | no | parsed, not generated |

## Not available yet

- a published npm package
- the visual Studio
- a plugin SDK

A native StackFoundry schema language is proposed. JDL and GDL would stay usable as imports, so schemas you write now are not wasted.
