---
title: Change and regenerate
description: Review a plan, approve risky steps, rename without losing data and migrate safely.
---

The routine is always the same: edit the schema or config, look at the plan, generate, migrate.

```bash
stackfoundry plan       # what would change, nothing is written
stackfoundry generate   # plan and write
```

Commit your work first, so that you can read the result as one diff.

## Read the plan

A plan covers four things:

| Part | What stops it |
|---|---|
| Files | you edited a generated file |
| Database migration | a destructive step you have not approved |
| API contract | a breaking change you have not approved |
| Security and recovery | a setting became weaker without `acceptReducedSecurity: true` |

Migration steps have a safety class:

| Class | Examples | Approval |
|---|---|---|
| safe | new table, optional column, longer text, new enum value, a declared rename | no |
| may fail | new required column with no default, new unique rule | no, but bad data makes the migration fail as a whole |
| destructive | dropped column or table, shorter text, removed enum value | yes |

## Approve

Each blocked item has an id. Approve one item, or a whole group:

```bash
stackfoundry generate --approve breaking-api
stackfoundry generate --approve drop-column --approve breaking-api
```

The groups are `destructive`, `breaking-api`, `access` (more people may do something) and `layout-move`. Prefer single ids or kinds, so that you do not approve something you have not read. Approvals are recorded in `.stackfoundry/changelog/`.

## Rename without losing data

StackFoundry sees a renamed field as one that disappeared and one that appeared. Say that it is a rename:

```bash
stackfoundry generate --rename Book.format=binding
stackfoundry generate --rename Author=Writer
```

The column or table is then renamed and its data stays. The plan points out pairs that look like a rename. For callers of the API it is still a breaking change.

## Save a plan and apply it later

```bash
stackfoundry plan --rename Book.format=binding --save plan.json
stackfoundry apply --plan plan.json --approve breaking-api
```

`apply` refuses the plan if anything changed in between. Renames and `--force` belong to the saved plan, so pass them to `plan`. Approvals go on `apply`.

## Migrate the database

Generating writes a migration file but does not touch a database. In development:

```bash
npm run build
npm run migration:run     # as the database owner; see the quick start
```

Everywhere else, use the script that takes and checks a backup first:

```bash
bash disaster-recovery/migrations/safe-migrate.generated.sh
```

It needs the owner's `DATABASE_URL`, `BACKUP_AGE_RECIPIENT`, `BACKUP_AGE_IDENTITY` and an empty scratch database in `MIGRATION_VERIFY_DATABASE_URL`. High security also requires `BACKUP_S3_URI` for the offsite copy. If a migration fails, the ones from that run are reverted.

To go back:

```bash
bash disaster-recovery/migrations/rollback-migration.generated.sh revert 1
```

A revert cannot bring back data that a destructive step removed. For that, restore the backup taken before the migration; the generated runbook `migration-rollback.md` has the steps.

:::caution
Never edit or delete a migration file. StackFoundry checks them and refuses to plan if one changed. Write a new change in the schema instead.
:::

## What it cannot plan

- moving to another tenancy mode
- moving an entity between tenant and global data
- squashing old migrations
