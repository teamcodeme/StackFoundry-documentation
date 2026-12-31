---
title: Offline clients
description: Keep chosen records on the device, change them without a connection, and bring both sides together later without losing a change.
---

Name what a device may keep and generate:

```yaml
offline:
  entities: all   # or a list: [Product, Customer]
```

The API gets `GET /api/sync` and two headers on single writes. The [TypeScript SDK](/project/typescript-sdk/) gets `OfflineClient`.

## In an application

```ts
const offline = new OfflineClient(api, new IndexedDbStore(`shop-${userId}`), { resources: ['products'] });

await offline.sync();                                      // send what waits, then fetch
const id = await offline.create('products', product);      // works without a connection
await offline.update('products', id, { name: 'New name' });
await offline.list('products');
```

The store has a name: use one per person, so that two people on one device never see each other's records. `IndexedDbStore` works in browsers, installed web apps and Ionic. `OfflineStore` has three methods, so you can keep records somewhere else, such as SQLite in a desktop application.

## Conflicts

A conflict is never decided silently. When somebody else changed the record first, the change stays on the device and `pending()` shows it. Choose for each record, or pass `onConflict` to decide in code:

```ts
await offline.resolve('products', id, 'server');   // or 'device'
```

A change that the API refuses, for example because it is not valid, stays too, with the reason.

## Without the SDK

| Request | What it does |
|---|---|
| `GET /api/sync?resources=products` | every record the caller may read, page by page |
| `GET /api/sync?resources=products&cursor=...` | what changed since that cursor; a deleted record comes as `record: null` |
| `Idempotency-Key: <uuid>` on a write | sent twice, the write happens once; for a create, the key becomes the id |
| `If-Match: "<revision>"` on a change | 412 when the record has changed since that revision |

A 410 answer means: start again without a cursor. It comes after a database restore, when the caller's permissions changed, or when the device was away longer than `SYNC_RETENTION_DAYS` (90 by default).

## Good to know

- A device holds only what the API would show its user. Every sync is checked like a normal read.
- The copy on the device is not encrypted. Leave sensitive entities out of the list, and call `clear()` when a person signs out.
- It works with tenancy `single` and `shared`. MongoDB documents, the other tenancy modes and services behind a gateway are not covered yet.
- Stored files are not kept on the device.
- The pages of your application need a service worker to open without a connection. StackFoundry does not generate one yet.
