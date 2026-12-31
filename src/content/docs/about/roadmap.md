---
title: Roadmap
description: What is done, what is being built and what comes before 1.0.
---

| Phase | Contents | Status |
|---|---|---|
| 0 | Foundation and release rules | done |
| 1 | Compiler, config and CLI | done |
| 2 | NestJS backend | done |
| 3 | Safe regeneration | done |
| 4 | Web apps, access policies, tenancy, cache | done |
| 5 | Microservices, Kubernetes, events, search, MongoDB, more backends | in progress |
| 6 | Studio, plugins, version 1.0 | planned |

Status on 31 December 2026.

## Still to come in phase 5

- the remaining document features in MongoDB: full-stack screens, several services, schema and database tenancy
- more go-duck features: federated reads arrived in PR 120, serverless in PR 121, usage metering in PR 122, `reset` in PR 123, the Ionic SDK in PR 124, the WSO2 API Manager project in PR 125, hybrid tenancy in PR 127 and its move tool in PR 128, structured logs, shared rate limits and the live status in PR 133, Google Cloud Run in PR 134, finding services in Kubernetes in PR 135, record tools in PR 136, reports and bulk changes in PR 137, scheduled jobs in PR 138, access rules at runtime in PR 139, broadcasts to many tenants in PR 140, the Postman collection in PR 142, MessagePack in PR 143, questions in plain language in PR 144, offline clients in PR 145, restore and safer moves for hybrid tenancy in PR 146, conformance suites for every backend language in PR 147, the first part of the Go backend in PR 148
- the rest of the native [Go backend](/guides/go-backend/), then Java and Python. Each must pass the same tests as NestJS ([the feature list](https://github.com/teamcodeme/StackFoundry/blob/development/docs/architecture/backend-conformance.md)). .NET is the first candidate after 1.0
- WSO2 in gateway topologies
- CRUDForge as an Angular provider

## Before 1.0

The gates include full CI for every supported stack, a licence review, a security review, recorded recovery drills, and packages on npm. Until then, expect changes that need attention when you upgrade.

## Planned: Blueprint, our own schema language

Blueprint (`.blueprint` files) is planned as the main format ([ADR 0045](https://github.com/teamcodeme/StackFoundry/blob/development/docs/adr/0045-native-schema-language.md)). JDL and GDL would remain as imports. Nothing is built yet, and the syntax for relationships is not decided.

The detailed plan is in the source repository: [roadmap.md](https://github.com/teamcodeme/StackFoundry/blob/development/docs/roadmap.md). Its progress notes can lag behind the code.
