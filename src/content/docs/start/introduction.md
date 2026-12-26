---
title: What StackFoundry does
description: What goes in, what comes out, and who it is for.
---

StackFoundry is a command-line generator. You describe your domain in JDL (the JHipster Domain Language) or GDL (the go-duck language), choose a stack in one YAML file, and it writes a complete application that you own.

It is meant to be run again and again. When the model changes, StackFoundry plans the file changes, the database migration and the effect on your API, and asks for approval before anything destructive.

## What you get

A generated project contains:

- a NestJS API on PostgreSQL, with an OpenAPI contract and a typed TypeScript client
- an optional web app in Angular, React or Next.js
- authentication, role, row and field policies, rate limits and an append-only audit log
- database migrations, each with a way back
- encrypted backups, restore scripts, runbooks and a restore drill
- generated tests for the contract, the security rules and the recovery scripts
- Docker Compose files, and a Helm chart if you ask for Kubernetes

Optional parts include multi-tenancy, change events, sagas, search, caching, GraphQL, gRPC, MongoDB documents and a microservice gateway.

## Two defaults you cannot switch off by accident

**High security.** `security.level` is `high` unless you say otherwise. Lowering any control takes two explicit settings, so the change is visible in review. See [Security](/operations/security/).

**Disaster recovery.** Every project ships with a recovery plan and scripts. You choose the targets, not whether to have one. See [Disaster recovery](/operations/disaster-recovery/).

## Is it ready for you?

StackFoundry is a preview at version 0.0.0. Try it, generate with it and read what it writes, but check [What works today](/start/status/) before you plan around a feature. The names of some planned stacks already appear in the configuration schema; asking for one of them gives an error rather than a half-working project.

Next: [install it](/start/installation/).
