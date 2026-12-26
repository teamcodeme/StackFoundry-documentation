---
title: Multi-tenancy
description: Serve several customers from one application and keep their data apart.
---

A tenant is a customer, or any group whose data others must not see. Choose how far apart the data is kept:

| `tenancy.mode` | Each tenant has | Good for |
|---|---|---|
| `single` | no tenants (default) | one organisation |
| `shared` | its own rows, protected by row-level security | many small tenants |
| `schema` | its own PostgreSQL schema | fewer tenants, clearer separation |
| `database` | its own PostgreSQL database | strongest separation, separate restore |
| `hybrid` | rows in a shared pool, or its own database for chosen tenants | many small tenants plus a few large or regulated ones |

```yaml
tenancy:
  mode: shared
```

:::caution
StackFoundry cannot move existing data from one mode to another. Decide before you have production data.
:::

Search, GraphQL, gRPC, messaging and MongoDB documents work with `single` and `shared` only.

## Tenant data and shared data

Entities belong to a tenant by default. Mark reference data that everyone shares:

```jdl
@tenancy(global)
entity Country {
  code String required unique
}
```

Every tenant can read global data. Only the platform role can change it. In `database` mode, a tenant's entity cannot have a relationship to a global one, because they live in different databases.

## Two kinds of administrator

- **Platform administrator**: has `ROLE_PLATFORM_ADMIN` in their token, and manages tenants and global data. This does not let them into a tenant's business data.
- **Tenant members**: have `ROLE_USER` or `ROLE_ADMIN` *inside a tenant*. These roles come from the membership, not from the token.

## Create a tenant

With a platform administrator's token in `$TOKEN`:

```bash
curl -s http://localhost:3000/api/platform/tenants \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"slug":"acme","name":"Acme"}'
```

Use the returned `id` to add a member. The last part of the path is the user's subject, the `sub` in their token:

```bash
curl -s -X PUT "http://localhost:3000/api/platform/tenants/$TENANT/members/$SUBJECT" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"roles":["ROLE_ADMIN"]}'
```

That user can now work in the tenant by naming it in every request:

```bash
curl -s http://localhost:3000/api/customers \
  -H "Authorization: Bearer $USER_TOKEN" -H "X-Tenant-ID: $TENANT"
```

The header only selects a tenant. The API checks the membership each time. In fullstack mode, `GET /api/account/tenants` lists the caller's tenants, and the web app shows them in a switcher.

## Limit what a tenant may store

```bash
curl -s -X PUT "http://localhost:3000/api/platform/tenants/$TENANT/quotas" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"quotas":{"customers":1000}}'
```

At the limit, creating another record gives 409. Lowering a limit never deletes anything.

## One database per tenant

In `database` mode a new tenant starts as `provisioning`, because the API is not allowed to create databases. The Compose setup runs a separate process that does it. By hand:

```bash
npm run tenants:provision -w apps/api -- "$TENANT"
npm run tenants:status -w apps/api
```

These commands need the database owner's `DATABASE_URL`. A tenant whose database is behind on migrations gets 503 until it is migrated.

## Shared pool plus dedicated databases (hybrid)

In `hybrid` mode every tenant has a placement in the registry. New tenants start `shared`: their rows sit in the pool database with row-level security, exactly as in `shared` mode, and no database is created for them. A `dedicated` tenant has its own database with the same tables and the same row-level security.

```yaml
tenancy:
  mode: hybrid
```

- The API picks the database per request from the tenant's placement. A tenant marked `moving`, or a dedicated tenant whose database is behind on migrations, gets 503 until it is ready again.
- `npm run tenants:migrate -w apps/api` brings dedicated tenant databases up to date. It needs the database owner's `DATABASE_URL`.
- Backups hold the pool and every dedicated database. Restoring one tenant works for shared tenants today.

Move a tenant with the database owner's `DATABASE_URL`:

```bash
npm run tenants:move -w apps/api -- "$TENANT" dedicated   # or: shared
```

While it moves, the tenant gets 503. Its rows are copied in one transaction, every table's row count is checked against the source, and only then does the tenant switch and the old copy get deleted. Each move is written to the audit log. If a move stops halfway, run the same command again. A database emptied by moving back to `shared` is kept.
- As in `database` mode, a tenant's entity cannot have a relationship to a global one.
- Not yet with `hybrid`: messaging, serverless, search, GraphQL, gRPC, MongoDB documents, file storage and federated reads.

:::note
Restoring one dedicated tenant from a backup, and Helm wiring for hybrid, come in the next steps of ADR 0058.
:::

## Read across tenants (federated reads)

With `tenancy.mode: shared` and `tenancy.federation: true`, an entity marked `@Federated` gets a read-only endpoint for platform administrators:

```http
GET /api/products/federated?tenants=<tenant-id>,<tenant-id>&page=0&size=20
```

- Only tokens with the platform role (permission `platform:federated`) may call it. Tenant members get 403.
- `tenants` lists 1 to 1000 tenant ids. Unknown, duplicate or suspended tenants are refused or left out.
- Each item carries its `tenantId`. Field read policies still apply, so hidden fields stay hidden.
- The query runs in a read-only transaction. PostgreSQL row-level security allows only the named tenants, through a separate `FOR SELECT` policy, so a bug cannot write or read another tenant.
- Every call is written to the audit log as `federated.read`.

`@Federated` is refused with `schema` or `database` tenancy, on global entities, with `rows: owner` policies, and on document entities.

## Export and restore one tenant

`disaster-recovery/export/export-tenant.generated.sh` writes one tenant's data to an encrypted archive, and `restore-tenant.generated.sh` puts one tenant back from a backup without touching the others. See [Disaster recovery](/operations/disaster-recovery/).
