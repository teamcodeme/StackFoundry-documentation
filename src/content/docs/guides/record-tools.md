---
title: Records and reports
description: Export, clone, suggestions, delete impact, timeline, anonymize, trends, pivot tables and bulk changes.
---

Every entity gets more than create, read, update and delete. There is nothing to switch on: an endpoint exists when the entity has something for it to do.

All of them need a signed-in caller, also when the entity itself is public. They follow the rules of the list: the same tenant, rows, hidden fields and filters. They are in the OpenAPI contract and the [TypeScript SDK](/project/typescript-sdk/). MongoDB entities do not have them yet.

## Tools for one record or a list

| Request under `/api/<entity>` | Permission | Exists when |
|---|---|---|
| `GET /export?format=csv` | read | always |
| `GET /autocomplete?field=name&q=ac` | read | there is a filterable text field |
| `GET /check-unique?field=email&value=a@example.com` | create | there is a unique field |
| `POST /{id}/clone` | create | the entity can be written |
| `GET /{id}/impact` | delete | the entity can be deleted |
| `GET /{id}/timeline` | read | `@Audited` or `@TrackViews` |
| `POST /{id}/anonymize` | delete | a field is marked as personal |

### Export

`format` is `csv`, `ndjson` or `xlsx`. The list filters and `sort` work here, and `fields` chooses the columns.

An export has every matching record or fails. More than 100,000 records are refused, so add a filter. Binary fields are left out. Each export is in the audit log.

### Clone

Send only the fields that must differ, such as a new unique name. The copy goes through the same checks as a normal create. Stored files are not copied.

### Impact of a delete

Shows what a delete would do to related records before you do it: `blocks`, `clears`, `unlinks`, `deletes` or `keeps`. A count is `null` when you may not read that entity.

### Anonymize

Mark the fields that hold personal data:

```yaml
security:
  policies:
    Customer:
      fields:
        email:
          personal: true
```

`POST /{id}/anonymize` then removes those values and keeps the record. An optional field becomes empty, and a required text gets a random placeholder.

Backups made earlier keep the data until they expire. Copies that other systems made from events or exports are not touched.

## Reports

### Trends

```text
GET /api/orders/trends?date=placedAt&interval=month&timeZone=Asia/Colombo&fn=sum&field=total
```

`interval` is `day`, `week`, `month`, `quarter` or `year`. Periods without records are included: 0 for a count, `null` for other functions.

`timeZone` takes a name, not an offset such as `+05:30`. A result with more than 1,000 periods is refused.

### Pivot tables

```text
GET /api/orders/pivot?row=status&column=country&fn=count
```

You get the cells and the totals per row, per column and overall. A result with more than 5,000 cells is refused.

## Changing many records

| Request | Does |
|---|---|
| `PATCH /api/<entity>/bulk` | changes the fields you send, per record |
| `PUT /api/<entity>/bulk` | replaces each record |
| `POST /api/<entity>/bulk-transition` | moves records to another state |

Each takes 1 to 100 records and changes all or none. If a record has a version, send it with that record.

```json
{ "ids": ["…", "…"], "field": "status", "from": ["OPEN"], "to": "APPROVED", "remarks": "Checked" }
```

With `from`, one record in another state stops the whole request with a 409. The remarks go into the audit log and stay there after an anonymization, so keep personal data out of them.
