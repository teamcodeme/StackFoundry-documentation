---
title: Change events
description: Publish every change to NATS or MQTT and stream it to browsers.
---

```yaml
integrations:
  messaging: nats   # or mqtt
```

Every create, update and delete then publishes an event. The event is saved in the same database transaction as the change, so you never get an event for something that did not happen, or miss one that did. If the broker is down, writes continue and events wait.

Tenancy must be `single` or `shared`.

## What an event contains

```json
{
  "specversion": "1.0",
  "id": "7f7b9a52-6e1e-4c1c-9d3e-0f5c7c1f2a10",
  "type": "sf.book-shop.book.updated",
  "data": { "resource": "book", "action": "updated", "id": "PASTE_AN_ID" }
}
```

Events use the CloudEvents format and are shown here without all their fields. They never contain the record's data. Read the record through the API, where access rules apply.

| Tenancy | NATS subject |
|---|---|
| `single` | `sf.<project>.<resource>.<action>` |
| `shared` | `sf.<project>.t.<tenant>.<resource>.<action>` |

MQTT uses `/` instead of `.`. Every channel is described in `packages/contracts/asyncapi/asyncapi.generated.yaml`.

An event can arrive more than once. Use its `id` to ignore repeats.

## Live updates over SSE

`GET /api/events` is a stream of server-sent events, limited to what the caller may read. If the connection drops, reconnect with the `Last-Event-ID` header and you get what you missed. A `resync` event means that is not possible: reload what you show and carry on.

The browser's built-in `EventSource` cannot send a token. Use a `fetch`-based client, or WebSocket.

## Live updates over WebSocket

1. `POST /api/events/tickets` with the user's token. The ticket works once, for 30 seconds.
2. Open `wss://<host>/api/events/ws`.
3. Send `{"ticket":"...","lastEventId":"..."}` within 5 seconds. `lastEventId` is optional.
4. Read `ready`, `event` and `resync` messages. Send nothing else.

| Close code | Meaning | Do this |
|---|---|---|
| 4000 | time limit reached | get a new ticket and resume |
| 4400 | bad message | fix the client |
| 4401 | bad or used ticket | get a new ticket |
| 4429 | too many streams | close some |
| 1013 | broker unavailable, or client too slow | retry later |

## Send old events again

If the broker lost data, publish everything since a moment again. Consumers skip what they already handled:

```bash
DATABASE_URL="$OWNER_DATABASE_URL" CONFIRM_REPLAY=yes \
  bash disaster-recovery/messaging/replay-events.generated.sh 2026-12-26T10:00:00Z
```

Published events are kept for 7 days (`MESSAGING_OUTBOX_RETENTION_HOURS`).
