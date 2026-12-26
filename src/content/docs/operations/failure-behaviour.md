---
title: When something is down
description: What keeps working when a dependency fails, and what you should do.
---

PostgreSQL is the source of truth. Everything else is a copy or a helper, so its failure affects only the feature that needs it.

| What fails | What happens | What to do |
|---|---|---|
| Event broker | writes continue; events wait; new live streams get 503 | bring it back; events are sent by themselves |
| Broker lost its data | consumers miss events | [replay](/guides/events/#send-old-events-again) them |
| Cache | reads go to the database and are slower | bring it back |
| Search engine | writes continue; search gets 503 | bring it back; waiting changes are indexed |
| MongoDB | document requests get 503; the API cannot start | bring it back, or restore |
| Another service | writes that refer to it get 503; the rest works | bring it back |
| One service behind the gateway | its paths get 503; the others work | bring it back |
| An event handler | the event is retried, then parked | fix the handler, then replay |
| A saga step | it is retried, then earlier steps are undone | look at sagas marked `failed` |
| PostgreSQL | the API is not ready | [restore](/operations/disaster-recovery/) or promote the standby |

## Health checks

- `GET /api/health/live`: the process is running. Use it to decide on a restart.
- `GET /api/health/ready`: the API can serve requests. Use it to decide whether to send traffic.

## Events and other systems

Delivery is "at least once". Inside your own database an event is handled once, but a call to an outside system can happen twice. Send an idempotency key, or make the call safe to repeat.

The full list, with the test behind each row, is in the source repository: [consistency.md](https://github.com/teamcodeme/StackFoundry/blob/development/docs/architecture/consistency.md).
