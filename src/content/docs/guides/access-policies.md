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

## Widening access later

When a change lets more people do something, the plan lists it and waits for `--approve access`. Narrowing access needs no approval.
