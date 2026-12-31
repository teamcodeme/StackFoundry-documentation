---
title: GraphQL
description: A read-only GraphQL endpoint next to REST.
---

```yaml
api:
  graphql: true
```

This adds `POST /api/graphql`. Use it to read several things in one request; make changes through REST.

```graphql
{
  product(id: "PASTE_AN_ID") { name price }
  tags(page: 0, size: 5, sort: "label,asc") {
    items { id label }
    total
  }
}
```

Each entity has a field for one record and one for a page. The schema is written to `docs/api/graphql.generated.md`.

## Same rules as REST

Tenancy, roles, rows, drafts and soft delete work as in REST. A field you may not read is `null`. Endpoint access needs a token, even for public data.

## NestJS services made before 31 December 2026

A short question could keep such a service busy without end. Update StackFoundry and run `stackfoundry generate` again to get the fix. Go services never had this fault.

## Limits

- queries only: no mutations or subscriptions
- a reference gives its `id` and `label`; you cannot follow it further
- binary, JSON and list fields are left out
- one operation per request; its size and depth are [limited](/reference/environment/#graphql)
- introspection is off in production
- tenancy `single` or `shared`
