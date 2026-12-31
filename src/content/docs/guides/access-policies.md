---
title: Access policies
description: Decide who may read and change each entity, row and field.
---

Nothing is public unless you say so. Without any settings, `ROLE_USER` and `ROLE_ADMIN` may read, and only `ROLE_ADMIN` may create, change and delete.

You change that per entity in the config:

```yaml title="config/stackfoundry.config.yaml"
security:
  policies:
    Product:
      create: [ROLE_EDITOR, ROLE_ADMIN]
      fields:
        stock: { read: [ROLE_EDITOR, ROLE_ADMIN], write: [ROLE_ADMIN] }
    ProductOrder:
      create: [ROLE_USER, ROLE_ADMIN]
      rows: owner
      rowsBypass: [ROLE_ADMIN]
```

## Actions

`read`, `create`, `update` and `delete` each take a list of roles. The list replaces the default, so repeat `ROLE_ADMIN` if administrators should keep access.

## Rows

`rows: owner` limits people to the records they created. Roles in `rowsBypass` see everything; the default is `ROLE_ADMIN`.

If you switch this on for an entity that already has data, those records have no owner. Only the bypass roles see them until you fill in `owner_subject` yourself.

## Fields

- `read`: who sees the field. Others do not get it in responses and cannot filter or sort on it.
- `write`: who may set it. A value sent by anyone else is ignored and noted in the audit log.

The web apps hide or lock these fields, and the API enforces the rule either way.

Some combinations are refused when you generate, with the reason: hiding a unique field, a role that may write but not read, or a required field that someone allowed to create records cannot set.

## Public actions

Whether an action needs no sign-in at all is part of the schema, not the config:

```jdl
open Announcement(read)
```

## Check a policy

An administrator can ask the running API what a set of roles may do:

```bash
curl -s http://localhost:3000/api/admin/policies/simulate \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"roles":["ROLE_USER"]}'
```

`GET /api/admin/policies` shows the whole matrix, and `GET /api/admin/audit` the audit log.

## Rules while the application runs

The policies above are part of the code, so changing them takes a release. With `security.accessRules: true`, an administrator can also add rules that work within seconds: take access away from one person, or give a team one more permission until Friday.

```yaml title="config/stackfoundry.config.yaml"
security:
  accessRules: true
```

```bash
curl -s http://localhost:3000/api/admin/access-rules \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"permission":"product:update","effect":"allow","role":"ROLE_USER","reason":"Stock count","expiresAt":"2027-01-08T18:00:00Z"}'
```

With tenants, the address is `/api/platform/access-rules`, for platform administrators only. A rule holds for every tenant, or for one with `tenantId`.

| Field | Meaning |
|---|---|
| `permission` | such as `product:update`, `product:*`, or `*` (only to deny) |
| `effect` | `allow` or `deny` |
| `role` or `subject` | a role, or one person: the `sub` of their token |
| `reason` | required, and kept in the audit log |
| `expiresAt` | optional: the rule ends by itself |

- A rule for a person decides about that person. If one of them denies, the person is denied.
- A rule for a role changes which roles grant the permission. Somebody with another granting role keeps access.
- To allow only one role, deny the role `*` and allow that role.

Rules count for REST, GraphQL, gRPC, exports and live events. They cannot change public actions, row or field policies, or the permissions for administration, so nobody can lock the administrators out.

If the application cannot read the rules for five minutes, signed-in people get a 503 until it can.

:::caution
A database restore also brings back older rules. Somebody you denied after the backup has access again. The generated runbook `disaster-recovery/runbooks/access-rules.md` shows how to repeat later changes first.
:::

A rule does not end a session. To stop an account completely, disable it in your identity provider.

The simulation above knows the rules: add `"subject":"<sub>"` to see what one person may do, and which rules decided it.

## Widening access later

When a change lets more people do something, the plan lists it and waits for `--approve access`. Narrowing access needs no approval.
