---
title: Project layout
description: What the folders in a generated project are for.
---

This is the layout of an API project with a web app. An API-only project has no `apps/web/`.

```text
book-shop/
├── config/stackfoundry.config.yaml   your choices
├── jdl/, gdl/                        your schema
├── apps/
│   ├── api/                          the NestJS API
│   └── web/                          the web app, in fullstack mode
├── packages/contracts/               OpenAPI file, TypeScript types and client
├── infrastructure/
│   ├── docker/                       Compose files and database setup
│   └── monitoring/                   Prometheus alert rules
├── security/                         baseline, threat model, runbooks
├── disaster-recovery/                plan, backup, restore, drills, runbooks
├── deploy/                           Helm chart, with Kubernetes on
├── tests/
│   ├── generated/                    rewritten on every run
│   └── custom/                       yours
├── docs/                             generated notes about this project
├── .github/workflows/                CI, security checks and restore drill
├── .stackfoundry/                    state used to plan the next change
└── AGENTS.md                         rules for AI coding agents working in the project
```

`AGENTS.md` tells AI coding agents which files are generated, where custom code goes, and which checks to run before a change. You may edit it; regeneration merges your edits like any shared file.

## Inside the API

```text
apps/api/src/
├── main.ts, app.module.ts            yours
├── modules/core/entities/book/       one folder per entity
│   ├── book.module.ts                yours
│   ├── controllers/  dto/  mappers/  models/
│   ├── repositories/  validators/  testing/
│   └── services/
│       ├── book.service.generated.ts
│       └── book.service.ts           yours
├── security/                         sign-in, guards and policies
├── audit/                            append-only audit log
├── database/                         data source and migrations
├── config/                           environment variables and their checks
├── health/, observability/           health checks and metrics
└── common/                           errors, queries, request context
```

Optional features add folders such as `messaging/`, `sagas/`, `tenancy/` and `identity/`.

A project split into [several services](/guides/microservices/) has `apps/gateway/` and one complete project per service in `services/`.

## Commit these

Commit everything except what `.gitignore` lists. In particular, commit `.stackfoundry/`: without it, StackFoundry cannot tell your edits from its own output or plan a migration.
