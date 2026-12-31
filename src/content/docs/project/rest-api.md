---
title: Using the REST API
description: Paths, lists, filters, references, errors and concurrent edits.
---

Every entity gets a path in plural kebab-case: `ProductCategory` is at `/api/product-categories`.

| Request | Does |
|---|---|
| `GET /api/books` | lists |
| `POST /api/books` | creates |
| `GET /api/books/{id}` | reads one |
| `PUT /api/books/{id}` | replaces |
| `PATCH /api/books/{id}` | changes the fields you send |
| `DELETE /api/books/{id}` | deletes |
| `GET /api/books/aggregate` | counts or sums, see [Aggregates](#aggregates) |
| `POST /api/books/bulk` | creates up to 100 |
| `PATCH /api/books/bulk` | changes up to 100 |
| `PUT /api/books/bulk` | replaces up to 100 |
| `POST /api/books/bulk-delete` | deletes up to 100 |

Every entity also has an export, clone, trends, pivot tables and more: see [Records and reports](/guides/record-tools/).

A `readOnly` entity has only the `GET` requests. The full contract is in `packages/contracts/openapi/openapi.generated.yaml`, and at `/api/docs` outside production.

## Lists

```text
GET /api/books?page=0&size=20&sort=title,asc&price.lt=20
```

- `page` starts at 0; `size` is 1 to 100, 20 by default
- `sort` is `field,asc` or `field,desc`, up to five times

```json
{ "items": [], "page": 0, "size": 20, "total": 0 }
```

## Filters

A filter is `field.operator=value`. Several filters must all match.

| Operator | Works on |
|---|---|
| `equals`, `notEquals`, `in` | text, numbers, dates, enums, UUIDs |
| `contains` | text |
| `gt`, `gte`, `lt`, `lte` | numbers, dates and times |
| `specified` | most fields; `true` finds records that have a value |

`in` takes up to 100 values separated by commas. Booleans support `equals` and `specified`; long text supports `contains` and `specified`. JSON and binary fields have no filters. An unknown field or operator gives a 400.

## Related records

Add `include` to a read to get the related records in the same response:

```text
GET /api/orders?include=customer
GET /api/orders/{id}?include=customer,lines
```

Each included record looks exactly as it does when you read it yourself, with the same hidden fields and row rules. You need read permission on the related entity, or the whole request is a 403. An unknown or repeated name is a 400. Includes go one level deep.

## Aggregates

```text
GET /api/orders/aggregate?fn=sum&field=total&groupBy=status&placedAt.gte=2026-12-01
```

- `fn` is `count` (the default), `sum`, `avg`, `min` or `max`. Every function except `count` needs a numeric `field`.
- `groupBy` is optional and returns at most 100 groups, largest first, with `truncated: true` when there were more.
- The list filters work here too. `page`, `size` and `sort` are refused.

```json
{ "fn": "sum", "field": "total", "groupBy": "status", "groups": [{ "key": "PAID", "value": "1250.00" }], "truncated": false }
```

Averages and decimal results are strings, so no precision is lost. The aggregate sees only the rows you could list, and you can't filter, measure or group by a field hidden from you.

## Bulk changes

```text
POST /api/books/bulk          { "items": [ { "title": "A" }, { "title": "B" } ] }
POST /api/books/bulk-delete   { "ids": [ "…", "…" ] }
```

Each takes 1 to 100 items and runs in one transaction: if one item fails, nothing changes. Every item is checked and audited as if you had sent it alone. Bulk delete answers 204. You can also [change many records](/guides/record-tools/#changing-many-records) at once.

## Values

- `BigDecimal` fields are strings, such as `"12.50"`.
- You send a reference as an id, `authorId`, and a many-to-many as a list, `tagIds`.
- You get a reference back as an object, such as `"author": { "id": "...", "name": "..." }`.
- Binary fields are base64, unless [file storage](/guides/file-storage/) is on: then they have their own upload and download routes.
- Properties the API does not know are refused.

## Concurrent edits

Give an entity a `@Version` field to stop two people overwriting each other:

```jdl
entity Price {
  @Version revision Integer
  amount BigDecimal required
}
```

Send the version you last read with your `PATCH`. If somebody changed the record since, you get 409; read it again and retry.

## MessagePack

With `api.messagepack: true`, every route that speaks JSON also speaks [MessagePack](https://msgpack.org), a binary form of the same data:

```sh
curl http://localhost:3000/api/books -H 'Accept: application/msgpack' -H "Authorization: Bearer $TOKEN" --output books.msgpack
```

- `Accept: application/msgpack` chooses it for the answer, `Content-Type: application/msgpack` for what you send. JSON stays the default.
- Dates and binary fields are text, as in JSON. Errors stay `application/problem+json`.
- In the SDK, pass `messagePack: true` to `ApiClient`.

It is off by default because it is not faster for everyone. In our measurement of 100 records the message was 18% smaller than JSON, but JavaScript took about four times as long to read and write it. It helps on slow networks, and with callers in Go or Java that have a fast decoder.

## Errors

Errors use the standard `application/problem+json` format and include a `requestId` you can look up in the logs.

| Status | Usual cause |
|---|---|
| 400 | invalid field, filter or reference |
| 401 | missing, expired or invalid token |
| 403 | signed in, but not allowed |
| 404 | no such record, or not one you may see |
| 409 | duplicate value, stale version, record in use, or tenant quota reached |
| 429 | too many requests |
| 503 | something the request needs is down |

The limit is 300 requests a minute at high security.
