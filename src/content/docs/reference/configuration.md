---
title: Configuration file
description: Every key in stackfoundry.config.yaml, with defaults and rules.
---

The file is `config/stackfoundry.config.yaml`. JSON works too. An unknown key is an error, so a typing mistake cannot go unnoticed. YAML anchors and aliases are not accepted.

Only `configVersion` and `project.name` are required:

```yaml
configVersion: 1
project:
  name: book-shop
```

Secrets never go in this file. See [Environment variables](/reference/environment/).

## Project

| Key | Values | Default |
|---|---|---|
| `configVersion` | `1` | required |
| `project.name` | lower-case letters, digits and single hyphens | required |
| `project.description` | up to 500 characters | |
| `schema` | list of files or folders, relative to this file | `[domain]` |
| `mode` | `api`, `fullstack` | `api` |

## Stack

| Key | Values | Default |
|---|---|---|
| `backend.language` | `nodejs`, `golang` | `nodejs` |
| `backend.framework` | `nestjs`, or `gin` for Go | `nestjs` |
| `backend.provider` | `native` | `native` |
| `frontend.framework` | `angular`, `react`, `nextjs` | required in fullstack mode |
| `frontend.provider` | `native` | `native` |
| `auth.mode` | `jwt`, `keycloak`, `oidc` | `jwt` |
| `tenancy.mode` | `single`, `shared`, `schema`, `database`, `hybrid` | `single` |
| `tenancy.federation` | `true`, `false` (needs a multi-tenant mode; reading across tenants needs `shared`) | `false` |
| `persistence.relational` | `postgresql` | `postgresql` |
| `persistence.document` | `mongodb` | off |

If you set one `backend` key, set all three. [Go](/guides/go-backend/) does not have every feature yet. `frontend` is not allowed in `api` mode.

The schema also knows the names of [planned stacks](/start/status/), such as `java`, `crudforge`, `local` and `kafka`. You can validate against them, but not generate.

## Features

| Key | Values | Default |
|---|---|---|
| `integrations.search` | `elasticsearch` | off |
| `integrations.storage` | `s3` | off ([file storage](/guides/file-storage/)) |
| `integrations.cache` | `redis`, `valkey` | off |
| `integrations.messaging` | `nats`, `mqtt` | off |
| `gateway.management` | `true`, `false` (needs several services and Keycloak) | `false` ([managed gateway](/guides/managed-gateway/)) |
| `gateway.exclude` | a list of entities | empty |
| `gateway.discover` | namespaces to look for services of other projects (needs `gateway.management` and Kubernetes) | empty ([services of other projects](/guides/managed-gateway/#services-of-other-projects)) |
| `gateway.discoverableBy` | namespaces whose gateway may use these services | empty |
| `integrations.apiManager` | `wso2` | off ([WSO2 API Manager](/guides/wso2/)) |
| `api.rest` | `true` | `true` |
| `api.graphql` | `true`, `false` | `false` |
| `api.grpc` | `true`, `false` | `false` |
| `api.messagepack` | `true`, `false` | `false` ([MessagePack](/project/rest-api/#messagepack)) |
| `offline.entities` | `all` or a list of entities | off ([offline clients](/guides/offline/)) |
| `ai.provider` | `anthropic`, `openai-compatible` | off ([questions in plain language](/guides/questions/)) |
| `observability.metrics` | `true`, `false` | `true` |
| `observability.tracing` | `true`, `false` | `false` |
| `observability.metering` | `true`, `false` | `false` |
| `jobs` | `true`, `false` | `false` ([scheduled jobs](/guides/scheduled-jobs/)) |
| `deployment.docker` | `true`, `false` | `true` |
| `deployment.kubernetes` | `true`, `false` | `false` |
| `deployment.serverless` | `aws-lambda`, `google-cloud-run` | off |
| `mobile.framework` | `ionic` (needs `keycloak` or `oidc`) | off ([Ionic apps](/guides/ionic/)) |

## Security

| Key | Values | Default |
|---|---|---|
| `security.level` | `high`, `standard` | `high` |
| `security.acceptReducedSecurity` | `true`, `false` | `false` |
| `security.encryptionAtRest` | `true`, `false` | `true` |
| `security.auditLog` | `true`, `false` | `true` |
| `security.rateLimiting` | `true`, `false` | `true` |
| `security.secrets.provider` | `env`, `kubernetes`, `vault`, `aws-secrets-manager`, `gcp-secret-manager`, `azure-key-vault` | `env` |
| `security.cors.origins` | list of exact http(s) addresses | `[]` |
| `security.policies.<Entity>` | see [Access policies](/guides/access-policies/) | |
| `security.accessRules` | `true`, `false` | `false` ([rules while the application runs](/guides/access-policies/#rules-while-the-application-runs)) |

Each policy can have `read`, `create`, `update` and `delete` (role lists), `rows` (`all` or `owner`), `rowsBypass` (roles) and `fields.<name>.read` and `.write` (roles). `fields.<name>.personal: true` marks personal data that [anonymize](/guides/record-tools/#anonymize) removes.

Rules:

- `level: standard` needs `acceptReducedSecurity: true`.
- At `high`, encryption, the audit log and rate limiting stay on.
- Every secret provider except `env` needs `deployment.kubernetes: true`. The exceptions are `aws-secrets-manager` with `deployment.serverless: aws-lambda` and `gcp-secret-manager` with `google-cloud-run`.
- At `high` with `deployment.serverless`, the provider must be the platform's own: `aws-secrets-manager` for Lambda, `gcp-secret-manager` for Cloud Run.
- At `high` on Kubernetes, `env` is not allowed.

## Disaster recovery

| Key | Values | Default |
|---|---|---|
| `disasterRecovery.tier` | `critical`, `standard`, `basic` | `standard` |
| `disasterRecovery.rpo`, `.rto` | a duration such as `30m`, `2h`, `1d` | from the tier |
| `disasterRecovery.backups.retentionDays` | 7 to 3650 | `30` |
| `disasterRecovery.backups.encrypted` | `true` | `true` |
| `disasterRecovery.backups.pointInTimeRecovery` | `true`, `false` | `true` |
| `disasterRecovery.backups.offsite` | `true`, `false` | `true` |
| `disasterRecovery.backups.immutable` | `true`, `false` | `true` |
| `disasterRecovery.restoreDrill` | `weekly`, `monthly`, `quarterly` | `monthly` |
| `disasterRecovery.standby` | `none`, `warm`, `hot` | `none` |

Rules:

- `rpo` and `rto` may only be tighter than the [tier](/operations/disaster-recovery/#choose-your-targets).
- `critical` needs a standby and point-in-time recovery.
- At high security, backups stay offsite and immutable.

## A larger example

```yaml title="config/stackfoundry.config.yaml"
configVersion: 1
project:
  name: help-desk
  description: Support tickets for several companies.
schema:
  - ../jdl
  - ../gdl
mode: fullstack
frontend:
  framework: react
auth:
  mode: keycloak
tenancy:
  mode: shared
integrations:
  cache: valkey
  messaging: nats
  search: elasticsearch
security:
  policies:
    Ticket:
      create: [ROLE_USER, ROLE_ADMIN]
      rows: owner
disasterRecovery:
  tier: critical
  standby: warm
  restoreDrill: weekly
```
