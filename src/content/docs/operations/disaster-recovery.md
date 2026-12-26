---
title: Disaster recovery
description: Set recovery targets, take encrypted backups, restore them and rehearse.
---

Every project contains a plan in `disaster-recovery/dr-plan.md`, scripts, and runbooks written for that project. **In an emergency, follow the runbook in your project.** This page explains how the parts work and how to set them up.

## Choose your targets

| Tier | You may lose up to (RPO) | You are back within (RTO) |
|---|---|---|
| `critical` | 5 minutes | 30 minutes |
| `standard` (default) | 1 hour | 4 hours |
| `basic` | 24 hours | 24 hours |

```yaml
disasterRecovery:
  tier: standard
  restoreDrill: weekly
  standby: none
```

`critical` also needs `standby: warm` or `hot`. You can set a tighter `rpo` or `rto`, but not a looser one. These are targets: only a drill on your own infrastructure shows whether you meet them.

## Set up backups

1. Install the PostgreSQL 17 client tools, `age` and the AWS CLI where backups will run.
2. Create a key pair, and move the private key somewhere offline:

   ```bash
   age-keygen -o backup-key.txt   # prints the public key
   ```

3. Create an S3 bucket with Object Lock, so that backups cannot be changed or deleted.
4. Schedule the backup at the interval in `disaster-recovery/backup/backup-policy.generated.yaml`:

   ```bash
   DATABASE_URL="$OWNER_DATABASE_URL" \
   BACKUP_AGE_RECIPIENT='age1...' \
   BACKUP_S3_URI='s3://my-backups/book-shop' \
     bash disaster-recovery/backup/backup.generated.sh
   ```

StackFoundry gives you the script and the policy. **Nothing runs it until you schedule it.**

Without `BACKUP_S3_URI` the script stops, because an offsite copy is required. For a trial on your own machine, add `BACKUP_REQUIRE_OFFSITE=false`.

For point-in-time recovery, also take base backups with `BACKUP_MODE=base` and keep the archived write-ahead log.

## Restore

| What happened | Use |
|---|---|
| Wrong or damaged data | `restore/restore-database.generated.sh` |
| Lost server, or you need a moment in time | `restore/restore-full.generated.sh` |
| One tenant's data is damaged | `restore/restore-tenant.generated.sh` |
| A migration went wrong | `migrations/rollback-migration.generated.sh` |
| The primary database is gone, and you have a standby | `standby/promote-standby.generated.sh` |

Restore into an empty database next to the live one first, and look at the result:

```bash
BACKUP_AGE_IDENTITY=backup-key.txt \
  bash disaster-recovery/restore/restore-database.generated.sh backup.age "$NEW_DATABASE_URL"
```

Restoring over a database that is not empty needs `RESTORE_CONFIRM` with that database's name. It replaces what is there.

## Rehearse

```bash
DRILL_ADMIN_URL='postgres://admin:...@scratch-server:5432/postgres' \
BACKUP_AGE_IDENTITY=backup-key.txt \
  bash disaster-recovery/drills/restore-drill.generated.sh
```

The drill restores the newest backup into a scratch database, checks it, measures the time and fails if a target is missed. Use a separate server, never production. The project also has a GitHub workflow that runs it on your schedule.

An empty database makes the drill fail, so load some data before your first try.

## Standby database

`standby: warm` or `hot` adds a second PostgreSQL that follows the first. `hot` also answers read-only queries. Check it with `standby/standby-status.generated.sh`.

To switch over, first make sure the old primary is really stopped. Two primaries at once will drift apart. Then:

```bash
CONFIRM_PROMOTE=yes bash disaster-recovery/standby/promote-standby.generated.sh
```

The Compose file runs both on one machine, which is fine for testing. In production, put the standby on another machine or in another zone.

## What backups leave out

Secrets, uploaded files stored elsewhere, the cache and the search index are not in the backup. The index can be [rebuilt](/guides/search/#rebuild-the-index). MongoDB has its [own backup](/guides/mongodb/#backups).
