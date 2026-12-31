---
title: Testing
description: What the generated tests check and how to run them.
---

StackFoundry writes tests for the code it generates. They run against real services, not mocks, so start PostgreSQL and load your environment first, as in the [quick start](/start/quick-start/).

| Command | Checks |
|---|---|
| `npm test` | unit, contract and security tests |
| `npm run test:unit` | validators and mappers |
| `npm run test:contract` | the API behaves as its OpenAPI file says |
| `npm run test:security` | sign-in, policies, hardening, audit log and rate limits |
| `npm run test:conformance` | the running service, seen from outside, does what the API contract promises |
| `npm run test:dr` | backup, restore, point-in-time recovery and migration rollback |
| `npm run test:tenancy` | tenants cannot reach each other's data (multi-tenant projects) |
| `npm run test:web` | web app unit tests (fullstack) |
| `npm run test:e2e` | browser tests against a running stack (fullstack) |

:::caution
Use a database made for tests. The suites create and change data, and the recovery tests create and drop databases.
:::

Tests for optional parts need the service they test. Give its address in `TEST_CACHE_URL`, `TEST_MESSAGING_URL`, `TEST_SEARCH_URL`, `TEST_MONGO_URL` or `KEYCLOAK_TEST_URL`. On your machine most of these tests skip without it; in CI they fail.

A test is also skipped when StackFoundry cannot invent a valid value, usually because of a strict `pattern`. The output says which field. Cover that entity in your own tests.

## Conformance suites

`npm run test:conformance` starts the built service and talks to it only over HTTP and gRPC, so the tests know nothing about the language it is written in. They prove that the [Go backend](/guides/go-backend/) behaves like the NestJS one, and Java and Python will have to pass them too. The files are in `tests/conformance`.

The suite for live events needs a broker: set `MESSAGING_URL`. The suites do not cover event handlers, sagas, search, files, questions in plain language and references to other services yet. The generated tests above cover those for NestJS.

## Your own tests

Put them in `tests/custom/`. Files in `tests/generated/` are rewritten. Run yours with `npm run test:custom -w apps/api`.

## In CI

The project includes GitHub workflows for build and tests, security checks and the scheduled restore drill. GitHub runs workflows only from the root of a repository, so keep the generated project at the root.
