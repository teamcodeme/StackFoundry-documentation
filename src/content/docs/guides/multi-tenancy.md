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

With `shared` and `hybrid`, PostgreSQL itself keeps the rows of tenants apart. It skips this for superusers and for roles with `BYPASSRLS`, so the service refuses to start with such a role in `DATABASE_URL`. Use the application role that the generated Compose file and Helm chart make, not the owner.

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

These commands need the database owner's `DATABASE_URL`. In a Go service the same actions are commands of the program itself: `apps/api/bin/api tenants provision "$TENANT"`, and likewise `status`, `migrate` and `move`. A tenant whose database is behind on migrations gets 503 until it is migrated.

## Shared pool plus dedicated databases (hybrid)

In `hybrid` mode every tenant has a placement in the registry. New tenants start `shared`: their rows sit in the pool database with row-level security, exactly as in `shared` mode, and no database is created for them. A `dedicated` tenant has its own database with the same tables and the same row-level security.

```yaml
tenancy:
  mode: hybrid
```

- The API picks the database per request from the tenant's placement. A tenant marked `moving`, or a dedicated tenant whose database is behind on migrations, gets 503 until it is ready again.
- `npm run tenants:migrate -w apps/api` brings dedicated tenant databases up to date. It needs the database owner's `DATABASE_URL`.
- Backups hold the pool and every dedicated database. `restore-tenant.generated.sh` brings back one tenant in either placement, also from a backup made before a move. The rows go to where the tenant is now.

Move a tenant with the database owner's `DATABASE_URL`:

```bash
npm run tenants:move -w apps/api -- "$TENANT" dedicated   # or: shared
bash deploy/kubernetes/move-tenant.generated.sh "$TENANT" dedicated   # the same, inside a cluster
```

While it moves, the tenant gets 503. The move first waits for transactions that are still open. The tenant's rows are copied in one transaction, every table's row count is checked against the source, and only then does the tenant switch and the old copy get deleted. Each move is written to the audit log. A move that fails leaves the tenant where it was. If the process dies halfway, run the same command again to finish, or name the old placement to call the move off. The runbook is `disaster-recovery/runbooks/tenant-move.md`. A database emptied by moving back to `shared` is kept.
- As in `database` mode, a tenant's entity cannot have a relationship to a global one.
- Not yet with `hybrid`: messaging, serverless, search, GraphQL, gRPC, MongoDB documents, file storage and federated reads.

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

Reading across tenants needs shared tenancy. Global entities, entities with `rows: owner` and document entities cannot be `@Federated`.

## Save one record in many tenants (broadcasts)

With `tenancy.federation: true`, a platform administrator can also save one record of a `@Federated` entity in many tenants, such as a price or a standard category. This works in every multi-tenant mode.

```http
POST /api/products/broadcast

{ "match": "sku", "record": { "sku": "A-1", "name": "Lamp", "price": "19.90" }, "tenants": ["<tenant-id>"] }
```

- `match` names a unique field. A tenant that already has a record with this value gets it replaced; the others get a new one. An entity without a unique field cannot be broadcast.
- `record` is the whole record, checked like a normal request. References to records of one tenant are refused.
- Leave out `tenants` to reach every tenant that is active now. Tenants you make later do not get it.
- The answer is `202`. Every tenant then has its own result: `succeeded`, `failed` with the reason, `skipped` or `superseded` by a newer version. One tenant never stops the others.
- Temporary errors are tried again up to eight times. The newest version of a record always wins.
- Quotas, events, search and the audit log of each tenant work as for a normal change.

Follow it at `GET /api/platform/broadcasts/{id}` and `.../{id}/deliveries?status=failed`. After you correct the reason, `POST .../{id}/retry` tries the failed and skipped tenants again. The generated runbook `disaster-recovery/runbooks/broadcasts.md` covers a wrong record and a restore.

## Export and restore one tenant

`disaster-recovery/export/export-tenant.generated.sh` writes one tenant's data to an encrypted archive, and `restore-tenant.generated.sh` puts one tenant back from a backup without touching the others. See [Disaster recovery](/operations/disaster-recovery/).
