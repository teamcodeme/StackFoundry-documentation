---
title: Event consumers
description: React to events from this or another service, once each.
---

With [messaging](/guides/events/) on, add a handler to a file that is yours:

```ts title="apps/api/src/messaging/event-handlers.ts"
import type { EventHandler } from './events.generated.js';

export const EVENT_HANDLERS: readonly EventHandler[] = [
  {
    name: 'product-changes',
    subjects: ['sf.catalog.product.>'],
    async handle(event, manager) {
      const { id } = event.data as { id: string };
      await manager.query('UPDATE product_summary SET stale = true WHERE product_id = $1', [id]);
    },
  },
];
```

With MQTT the subject is `sf/catalog/product/#`. Here `product_summary` stands for a table of your own.

## In a Go service

```go title="apps/api/internal/app/event-handlers.go"
func EventHandlers(_ service.Tools) []messaging.Handler {
	return []messaging.Handler{{
		Name:     "product-changes",
		Subjects: []string{"sf.catalog.product.>"},
		Handle: func(ctx context.Context, tx pgx.Tx, event *messaging.Event) error {
			change, err := event.Change()
			if err != nil {
				return err
			}
			_, err = tx.Exec(ctx, "UPDATE product_summary SET stale = true WHERE product_id = $1", change.ID)
			return err
		},
	}}
}
```

Go and NestJS services understand each other's events, and the rules below are the same. In Go, write through `tx`.

## What you can rely on

- **Handled once.** The handler runs in a database transaction that also records the event id. A repeated event is skipped.
- **Retried.** If the handler throws, everything it wrote is rolled back and it runs again, after a growing delay.
- **Parked, not lost.** After 5 attempts the event is stored in `inbox_event` with its error, and later events continue. Fix the handler, then have the source replay its events.

In NestJS, write through `manager`, not through another connection, or your change is not part of that transaction. "Once" also covers only your own database: a call to another system can be repeated.

Keep `name` stable. It identifies the consumer; a new name starts from new events only.

`MESSAGING_CONSUMERS_ENABLED=false` switches consumers off for one instance.
