---
title: Sagas
description: Run a process over several services, and undo it when a step fails.
---

A saga is a list of steps. Each step can have an undo. If a step keeps failing, the completed steps are undone, last one first. Sagas are available in projects with [messaging](/guides/events/).

```ts title="apps/api/src/sagas/sagas.ts"
import { inventory } from './inventory-client.js';
import { defineSaga, type SagaDefinition } from './saga.types.generated.js';
export { defineSaga };

const placeOrder = defineSaga<{ orderId: string; reservationId?: string }>({
  name: 'place-order',
  steps: [
    {
      name: 'reserve-stock',
      async run(ctx) {
        ctx.data.reservationId = await inventory.reserve(ctx.data.orderId, ctx.idempotencyKey);
      },
      async compensate(ctx) {
        if (ctx.data.reservationId) await inventory.release(ctx.data.reservationId);
      },
    },
    {
      name: 'confirm-order',
      async run(ctx) {
        await ctx.transaction(m => m.query('UPDATE purchase_order SET confirmed = true WHERE id = $1', [ctx.data.orderId]));
      },
    },
  ],
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each saga has its own data type
export const SAGAS: readonly SagaDefinition<any>[] = [placeOrder];
```

`inventory` stands for your own client for another service.

## Start one

Inject `SagaRunner` (from `sagas/saga-runner.generated.ts`) into one of your providers, in a module that imports the generated messaging module:

```ts
await this.sagas.start('place-order', { orderId }, { key: orderId });
```

- `key` makes a repeated start return the first saga instead of starting another.
- Pass `manager` as well when you are inside a transaction. If it rolls back, the saga never started.

## In a Go service

```go title="apps/api/internal/app/sagas.go"
type placing struct{ OrderID, ReservationID string }

func Sagas(_ service.Tools) []saga.Definition {
	return []saga.Definition{saga.Define("place-order",
		saga.Step[placing]{
			Name: "reserve-stock",
			Run: func(ctx context.Context, work *saga.Work[placing]) (err error) {
				work.Data.ReservationID, err = inventory.Reserve(ctx, work.Data.OrderID, work.IdempotencyKey)
				return err
			},
			Compensate: func(ctx context.Context, work *saga.Work[placing]) error {
				return inventory.Release(ctx, work.Data.ReservationID)
			},
		},
	)}
}
```

Start it from an event handler or a route of yours, which get `tools`:

```go
id, err := tools.Sagas.Start(ctx, "place-order", placing{OrderID: orderID}, saga.Options{Key: orderID})
```

`Options.Tx` starts the saga only if that transaction is committed.

## Rules for steps

The names are those of NestJS. Go has the same ones on `work`: `work.IdempotencyKey`, `work.Data`.

- **A step can run more than once.** Make it safe to repeat. Send `ctx.idempotencyKey` to other services so that they can ignore repeats.
- **Change `ctx.data` to pass values on.** It is saved when the step succeeds.
- **The failed step itself is not undone**, only the ones before it.

A step is tried 5 times. If an undo keeps failing too, the saga is marked `failed` and waits for a person; the generated messaging runbook explains what to do.
