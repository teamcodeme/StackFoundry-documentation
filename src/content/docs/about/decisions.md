---
title: Design decisions
description: Why StackFoundry works the way it does, with links to the original records.
---

Every important choice has a decision record in the source repository. Read one when you want to know why something works as it does, or what was rejected. The records are written for contributors.

## Product and process

- [0001: Independent generator architecture](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0001-architecture.md)
- [0002: Release governance](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0002-release-governance.md)
- [0009: Stackestra product identity](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0009-stackestra-brand.md)
- [0010: Versioned working branches](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0010-versioned-branch-strategy.md)
- [0012: StackFoundry product name](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0012-stackfoundry-name.md)
- [0007: Polyglot backend targets](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0007-polyglot-backend-targets.md)
- [0060: Backend languages for v1.0](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0060-v1-backend-languages.md)
- [0063: One feature contract for every backend language](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0063-backend-conformance.md)
- [0078: The native Go backend, part 1](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0078-native-go-backend.md)
- [0079: Go backend, part 2: shared tenancy](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0079-go-shared-tenancy.md)
- [0080: Go backend, part 3: events between services](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0080-go-events-between-services.md)
- [0081: gRPC in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0081-go-grpc.md)
- [0082: MessagePack and access rules in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0082-go-messagepack-and-access-rules.md)
- [0083: Scheduled jobs in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0083-go-scheduled-jobs.md)
- [0084: Usage metering and tracing in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0084-go-metering-and-tracing.md)
- [0085: Response cache and shared rate limits in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0085-go-cache-and-shared-rate-limits.md)
- [0086: Files of records in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0086-go-file-storage.md)
- [0087: Search in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0087-go-search.md)
- [0088: The read-only GraphQL API in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0088-go-graphql.md)
- [0089: Go services on Kubernetes](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0089-go-kubernetes.md)
- [0090: Go services on Google Cloud Run](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0090-go-cloud-run.md)
- [0091: Questions in plain language in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0091-go-questions-in-plain-language.md)
- [0092: Offline clients in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0092-go-offline-clients.md)
- [0093: A schema for each tenant in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0093-go-schema-per-tenant.md)
- [0094: Databases for tenants in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0094-go-tenant-databases.md)
- [0095: Reads and broadcasts across tenants in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0095-go-reads-and-broadcasts-across-tenants.md)
- [0096: MongoDB documents in the Go backend](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0096-go-mongodb-documents.md)
- [0097: Several Go services behind the gateway](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0097-go-several-services.md)
- [0004: Selectable frontend targets](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0004-frontend-targets.md)
- [0005: CRUDForge as optional Angular provider](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0005-crudforge-provider.md)

## Language and generated projects

- [0011: Phase 1 compiler design](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0011-phase-1-compiler.md)
- [0003: CRUDForge-inspired generated source layout](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0003-generated-source-layout.md)
- [0014: CRUDForge-style repository and generated application layout](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0014-crudforge-style-layout.md)
- [0015: Phase 2 NestJS generator](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0015-phase-2-nest-generator.md)
- [0017: Smart regeneration: plan/apply, 3-way merge and reviewed migrations](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0017-smart-regeneration.md)

## Security and recovery

- [0013: High security and disaster recovery for every generated application](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0013-security-and-disaster-recovery.md)
- [0008: Authentication profiles](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0008-authentication-profiles.md)
- [0021: Access policies: RBAC per action, owner rows, field visibility and the admin API](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0021-access-policies.md)
- [0016: Shared tenancy with row-level security, tested recovery and real Keycloak](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0016-shared-tenancy-pitr-keycloak.md)
- [0024: Tenant quotas and tenant export](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0024-tenant-quotas-and-export.md)
- [0030: Standby databases and cluster-loss recovery](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0030-standby-cluster-loss.md)

## Tenancy

- [0006: First-class tenancy and enterprise parity](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0006-enterprise-tenancy-and-parity.md)
- [0022: Schema-per-tenant placement](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0022-schema-per-tenant.md)
- [0023: Database-per-tenant placement](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0023-database-per-tenant.md)

## Web apps and client

- [0018: Full-stack mode with a native Angular app, built-in sign-in and browser security](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0018-fullstack-angular.md)
- [0019: Native React (Vite) app and a typed API SDK from the contracts](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0019-react-and-typed-sdk.md)
- [0020: Native Next.js app on the React screens](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0020-nextjs.md)

## Features

- [0025: go-duck entity features on NestJS](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0025-entity-features.md)
- [0026: Redis/Valkey response cache with tenant namespaces](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0026-response-cache.md)
- [0034: Full-text search through a queue table](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0034-search-elasticsearch.md)
- [0036: A read-only GraphQL API over the entity services](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0036-graphql-read-api.md)
- [0037: A read-only gRPC API](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0037-grpc-read-api.md)
- [0044: MongoDB document entities](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0044-mongodb-document-entities.md)
- [0045: A native schema language (proposed)](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0045-native-schema-language.md)
- [0047: Aggregate API](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0047-aggregate-api.md)
- [0048: Bulk operations](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0048-bulk-operations.md)
- [0069: Record tools](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0069-record-tools.md)
- [0070: Reports and bulk changes](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0070-reports-and-bulk-changes.md)
- [0071: Scheduled jobs](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0071-scheduled-jobs.md)
- [0072: Access rules at runtime](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0072-access-rules-at-runtime.md)
- [0073: Broadcasts to many tenants](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0073-broadcasts.md)
- [0074: One complete API contract, and a Postman collection from it](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0074-complete-contract-and-postman.md)
- [0075: MessagePack next to JSON](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0075-messagepack.md)
- [0076: Questions in plain language](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0076-questions-in-plain-language.md)
- [0077: Offline clients](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0077-offline-clients.md)
- [0049: Expanding relations with `?include=`](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0049-include-relations.md)

## Events

- [0031: Messaging: transactional outbox, NATS JetStream, live events](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0031-messaging-outbox.md)
- [0038: Resumable live events (Last-Event-ID replay from the outbox)](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0038-live-events-resume.md)
- [0039: Idempotent event consumers with an inbox](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0039-event-consumers-inbox.md)
- [0040: Event consumers on MQTT](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0040-mqtt-event-consumers.md)
- [0041: Live events over WebSocket](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0041-live-events-websocket.md)
- [0042: Sagas with compensation](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0042-sagas.md)

## Services and operations

- [0027: JDL applications, deployments and service assignment](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0027-service-assignment.md)
- [0028: Gateway topologies: an nginx gateway and one NestJS project per service](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0028-gateway-topology.md)
- [0035: References between microservices](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0035-cross-service-references.md)
- [0043: Partial failure through the gateway, and the consistency matrix](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0043-partial-failure-gateway.md)
- [0046: gRPC between services and a composition gateway](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0046-service-grpc-and-composition-gateway.md)
- [0059: Managed gateway](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0059-managed-gateway.md)
- [0061: Gateway plans, versions, usage and declared requests](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0061-gateway-plans-versions-usage.md)
- [0062: Admin screen of the managed gateway](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0062-gateway-admin-screen.md)
- [0029: Kubernetes: a hardened Helm chart, kind checks and secret stores](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0029-kubernetes-helm.md)
- [0032: Observability: Prometheus metrics and recovery alerts](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0032-observability-metrics.md)
- [0033: Tracing with OpenTelemetry](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0033-tracing-opentelemetry.md)
