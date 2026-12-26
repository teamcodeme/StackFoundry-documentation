---
title: Troubleshooting
description: Fixes for the problems you are most likely to meet.
---

## Generating

### "Generation ready: no", or NK5101

Something in your schema or config is not supported yet. `stackfoundry inspect --format human` shows which capability is planned or unsupported. Compare with [What works today](/start/status/).

### Unknown type 'string'

JDL types start with a capital: `String`. Lower case is GDL, in a `.gdl` file.

### It says I edited a generated file

Move your change to [a file that is yours](/project/customise/), and restore the generated one with Git.

### The plan wants to drop a column I only renamed

Declare the rename: `--rename Entity.oldName=newName`. Do not approve the drop, which loses the data.

### An approval is missing

The plan prints the id to pass to `--approve`. Read what it does first.

### NK5002 about security

You switched off a protection that high security requires. See [Lower the level](/operations/security/#lower-the-level).

## Starting

### Compose: "required variable ... is missing"

Add `--env-file .env` to the command, and check that the value is not empty.

### "Missing required environment variable"

`npm start` does not read `.env`. Load it first: `set -a; . ./.env; set +a`.

### Migration: "permission denied for schema public"

You are migrating with the API's limited role. Use the database owner, as in the [quick start](/start/quick-start/#5-create-the-tables).

### Password authentication failed after I changed .env

PostgreSQL sets passwords only when its volume is first created. In development, if you do not need the data, delete the volume with `docker compose ... down --volumes` and start again.

### Port 5432 or 3000 is already in use

Stop the other program. For the API you can also set another `PORT`.

### It refuses to start in production

The message names the setting. Usually a service address has no TLS or no password, or `METRICS_TOKEN` is missing.

## Calling the API

### 401

The token is missing, expired, signed with another key, or has the wrong `iss` or `aud`. Compare its claims with `JWT_ISSUER` and `JWT_AUDIENCE`, or with the OIDC settings.

### 403

The token is fine, but the roles are not enough. [Simulate the policy](/guides/access-policies/#check-a-policy) to see what those roles may do. In a multi-tenant project, roles come from the tenant membership and not from the token.

### 400 about X-Tenant-ID

Send the tenant's id in the `X-Tenant-ID` header.

### 400 on a filter

Use `lt`, not `lessThan`. The operators are listed in [Using the REST API](/project/rest-api/#filters).

### 409

The value exists already, the version is out of date, the record is still referenced, or the tenant is at its quota. The `detail` in the answer says which.

### An event or search result is late

Events and search follow a moment after a change. If they stay behind, check that the broker or search engine is running.

## Still stuck?

[Open an issue](https://github.com/teamcodeme/StackFoundry/issues) with the command, the full error and a small schema that shows the problem. Remove passwords and tokens first.
