---
title: What works today
description: Supported, partly supported and planned features, as of phase 5.
---

This page describes the `development` branch on 31 December 2026 (commit `05988fc`, after PR 148), during phase 5 of the [roadmap](/about/roadmap/). "Works" means StackFoundry generates it and the repository's own CI tests it.

To check your own project, run `stackfoundry inspect --format human`. The CLI is the final word if it disagrees with this page.

## Stacks

| Area | Works | Not yet |
|---|---|---|
| Backend | NestJS (native); [Go](/guides/go-backend/) (native, first part) | the rest of Go, then Java and Python for 1.0; .NET after it |
| Web app | Angular, React with Vite, Next.js (all native) | CRUDForge as a provider |
| Database | PostgreSQL; MongoDB for `@Document` entities | other relational databases |
| Deployment | Docker Compose, Kubernetes with Helm | serverless, OpenShift, Docker Swarm |

## Features on NestJS

For Go, see [what it has today](/guides/go-backend/#what-it-has-today).

| Feature | Works | Limits |
|---|---|---|
| REST API with filters, sorting and paging | yes | |
| Aggregates (`count`, `sum`, `avg`, `min`, `max`, group by) | yes | also on MongoDB documents |
| Bulk create and bulk delete | yes | 1 to 100 items, all or none; also on MongoDB documents |
| [Record tools](/guides/record-tools/): export, clone, suggestions, delete impact, timeline, anonymize | yes | not on MongoDB documents yet |
| [Trends, pivot tables and bulk changes](/guides/record-tools/#reports) | yes | not on MongoDB documents yet |
| [Offline clients](/guides/offline/) | yes | tenancy `single` and `shared`; not on MongoDB documents or behind a gateway yet |
| [Questions in plain language](/guides/questions/) | yes | not on MongoDB documents or behind a gateway yet; not measured with a real model |
| Related records with `?include=` | yes | one level |
| Sign-in: `jwt`, `keycloak`, `oidc` | yes | `local` sessions are planned |
| Access policies by role, row and field | yes | field policies cover plain fields, not relationships |
| Tenancy: `single`, `shared`, `schema`, `database`, `hybrid` | yes | `hybrid` moves tenants with `tenants:move` and restores them in either placement; federated reads work with `shared` |
| Audit, soft delete, drafts, read receipts, archive and active flags | yes | |
| Optimistic locking with `@Version` | yes | |
| Cache: Redis or Valkey | yes | |
| Change events: NATS or MQTT | yes | tenancy single or shared; Kafka is planned |
| Event consumers and sagas | yes | need messaging |
| Search: Elasticsearch | yes | tenancy single or shared |
| File storage: S3-compatible bucket | yes | `mode: api`, tenancy single or shared, no Kubernetes yet |
| GraphQL | read-only | tenancy single or shared |
| gRPC | read-only, with a health service | tenancy single or shared; also used between services |
| MongoDB documents | yes, including events, search, GraphQL, gRPC and Kubernetes | `mode: api`, tenancy single or shared; [more limits](/guides/mongodb/#limits) |
| Metrics, alert rules, tracing | yes | tracing is off by default |
| Structured logs and live system status | yes | the status is not available on AWS Lambda |
| Rate limits | yes | counted over all replicas with a cache |
| Datadog / StatsD metrics push | yes | off until `STATSD_HOST` is set |
| Gateway with several services | yes | `mode: api`, Keycloak or OIDC, single tenancy |
| Calls between services over gRPC, with service accounts | yes | Keycloak |
| Composed and open APIs at the gateway | yes | defined in files |
| [Managed gateway](/guides/managed-gateway/): APIs, clients, plans and an admin screen while it runs | yes | Keycloak; copies are read-only |
| [Services of other projects at the gateway](/guides/managed-gateway/#services-of-other-projects) | yes | Kubernetes; one cluster and one realm; reading only |
| Standby database and cluster-loss drill | yes | |
| `AGENTS.md` for AI coding agents in every project | yes | |
| SonarQube analysis in the generated CI | yes | runs when `SONAR_HOST_URL` is set |
| `stackfoundry init` for a new project | yes | |
| `stackfoundry reset` for edited files | yes | backs up your versions first |
| Angular SDK for Ionic apps | yes | needs keycloak or oidc |
| WSO2 API Manager project | yes | not tested against a live WSO2 |
| Embedded entities (`@Embed`) | yes | inside MongoDB documents |
| gRPC-Web for browsers | yes | off until `GRPC_WEB_ENABLED=true` |
| Federated reads (`@Federated`) | yes | platform role, `shared` tenancy |
| [Broadcasts to many tenants](/guides/multi-tenancy/#save-one-record-in-many-tenants-broadcasts) | yes | `tenancy.federation: true`, every multi-tenant mode |
| [Postman collection](/project/postman/) and complete API contract | yes | every project |
| [Conformance suites](/project/testing/#conformance-suites) | yes | every project |
| [MessagePack next to JSON](/project/rest-api/#messagepack) | yes | `api.messagepack: true` |
| Usage metering per tenant, caller and route | yes | `observability.metering: true` |
| [Access rules at runtime](/guides/access-policies/#rules-while-the-application-runs) | yes | `security.accessRules: true` |
| [Scheduled jobs](/guides/scheduled-jobs/) | yes | `jobs: true`; not on AWS Lambda |
| Serverless on AWS Lambda | yes | `mode: api`; see the [guide](/guides/serverless/) for what is refused |
| Google Cloud Run | yes | `mode: api`; not yet tried on a real Google account; see the [guide](/guides/serverless/) |

## Not available yet

- a published npm package
- the visual Studio
- a plugin SDK

A native StackFoundry schema language is proposed ([ADR 0045](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0045-native-schema-language.md)). JDL and GDL would stay usable as imports, so schemas you write now are not wasted.
