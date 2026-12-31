---
title: Scheduled jobs
description: Run your own code at set times, once over all replicas, with retries, a job for each tenant and an outside trigger.
---

Turn jobs on in the config and generate:

```yaml
jobs: true
```

Write your jobs in `apps/api/src/jobs/jobs.ts`, or in `apps/api/internal/app/jobs.go` of a Go service. StackFoundry creates this file once and never overwrites it.

```ts
import type { JobDefinition } from './job.types.generated.js';

export const JOBS: readonly JobDefinition[] = [
  {
    name: 'close-old-orders',
    schedule: '30 2 * * *',
    timeZone: 'Asia/Colombo',
    async run(ctx) {
      await ctx.transaction(m => m.query("UPDATE purchase SET status = 'CLOSED' WHERE placed_at < $1::timestamptz - interval '90 days'", [ctx.dueAt]));
    },
  },
];
```

## Schedule

A schedule has five fields: minute, hour, day of the month, month, and day of the week (0 or 7 is Sunday). Numbers, `*`, ranges, steps and lists work. Names and `@daily` do not. Without `timeZone` it is UTC. A wrong schedule stops the start of the application.

## What you can rely on

- A time runs once, however many replicas there are. PostgreSQL keeps them apart; no Redis is needed.
- Runs of one job never overlap.
- After an outage a job runs once, not once for every time it missed. `ctx.dueAt` is the first missed time.
- When a run fails, or its process dies, it is tried again, 3 times by default.

:::caution
A run can start again after it has done part of its work. Write jobs so that a second run does no harm, and send `ctx.runId` to other services as the idempotency key.
:::

## Options

| Option | Default | Meaning |
|---|---|---|
| `attempts` | 3 | how often a failing run is tried, 1 to 20 |
| `timeoutMs` | 10 minutes | longest time of one attempt, up to 24 hours |
| `roles` | none | the roles the job has in the services it calls |
| `forEachTenant` | `false` | one run for each active tenant, in multi-tenant projects |

A job has no rights by default. `ctx.get(OrderService)` gives you an entity service, which applies its field and row rules to the roles of the job. The audit log shows the job as `job:<name>`.

`ctx.signal` is aborted when the time is over or the process stops. Pass it to `fetch` and check it in long loops: a job that ignores it can go on while the next attempt starts elsewhere.

With `forEachTenant`, each tenant has its own run and attempts. One failing tenant does not stop the others.

## See and start jobs

| Request | Answer |
|---|---|
| `GET /api/admin/jobs` | every job with its next time and last result |
| `GET /api/admin/jobs/{name}/runs` | its runs, newest first |
| `POST /api/admin/jobs/{name}/run` | starts it now |

In multi-tenant projects the path is `/api/platform/jobs`, for platform administrators only. With metrics on, an alert fires when a job has failed its last attempt.

## An outside scheduler

You do not need one. If you want one, set `JOBS_TRIGGER_TOKEN` (32 characters or more) and call `POST /api/jobs/run-due` with the header `X-Jobs-Token`. It runs what is due and answers when that has ended. The caller cannot choose a job. Set `JOBS_SCHEDULER=false` to stop the application from starting jobs by itself.

The other settings are in [environment variables](/reference/environment/#scheduled-jobs).

## Where it runs

On Google Cloud Run, a project with jobs always keeps one instance running. AWS Lambda is refused, because a job may run longer than a request.

A backup that you restore for a test must run with `JOBS_SCHEDULER=false`. Otherwise its jobs act on the real world.
