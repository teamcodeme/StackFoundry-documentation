---
title: Managed gateway
description: Copy, combine, publish and protect APIs while the gateway runs.
---

A gateway topology can be managed while it runs. You can make new APIs from the ones your services have, open or close them, and give partners access, without generating or deploying again.

Turn it on in the config, then run `stackfoundry generate`:

```yaml
gateway:
  management: true
  exclude: [AuditNote]   # entities the gateway may never read (optional)
```

It needs `auth.mode: keycloak`. APIs written in `compositions/` files keep working next to the ones made at runtime.

## The admin screen

Open `/gateway/` on the gateway and sign in. You need the Keycloak role `gateway:admin`. There you can:

- **copy an API** and choose the fields callers see
- **combine sources**: one record or a list from several services in one answer
- **try it** on the real services before you save it
- publish, block, deprecate and retire an API, or bring back an earlier version of its definition
- make clients, assign APIs to them and put them on a plan
- see usage and the history of every change

If people reach the gateway at another address than `http://localhost:8080`, set `GATEWAY_PUBLIC_URL` (such as `https://api.example.com`) in Keycloak's environment before the realm is imported. `GATEWAY_CONSOLE=false` on the composer turns the screen off.

Everything on the screen is also an API under `/api/gateway`. The generated `apps/composer/README.generated.md` lists its calls.

## Services of other projects

In Kubernetes, the gateway can also use services that another StackFoundry project deployed, in the same cluster and the same Keycloak realm. Both sides must agree.

The project with the services names the namespaces that may use it:

```yaml
gateway:
  discoverableBy: [shop]
```

The project with the gateway names the namespaces to look in:

```yaml
gateway:
  management: true
  discover: [finance]
```

Generate and deploy both. Then the project with the services lets the gateway read them, once. Sign in with `kcadm.sh` first:

```bash
REALM=company NAMESPACE=finance bash infrastructure/keycloak/allow-gateway.generated.sh
```

Add `--revoke` to take it away again.

The admin screen now lists the services it found. Nothing is offered yet: choose **Connect** for a service, and its data can be used in new APIs, next to your own services. If the other project changes its fields later, the screen shows the difference and you decide when to take it over. A change that an API of yours cannot survive is refused.

Entities in `gateway.exclude`, records that belong to their owner and fields with a read policy are never offered. Services in another cluster or realm are not found.

## Open and closed

| | Address | Who may call it |
|---|---|---|
| Closed | `/api/compose/...` | clients you assign it to, and people with the role `api:<name>` |
| Open | `/open/...` | anyone, within a limit of calls per minute for each address |

A new API starts as a draft and is not served until you publish it. Copies are read-only: callers can list records and read one by id.

The gateway reads with its own account. Fields with a read policy, and records that belong to their owner, cannot be used at all.

## Clients

Making a client creates it in Keycloak and shows its id and secret. The secret is shown once. The client gets a token with it and calls the API:

```bash
TOKEN=$(curl -s -u "$CLIENT_ID:$CLIENT_SECRET" -d grant_type=client_credentials "$TOKEN_URL" | jq -r .access_token)
curl -H "authorization: Bearer $TOKEN" https://api.example.com/api/compose/products
```

When you take an API away from a client, or delete the client, its calls stop at once, even if its token has not expired.

## Plans

A plan limits a client's calls per minute, day and month over all its APIs, counted in UTC. Over the limit, the gateway answers 429 and says when to try again.

Replicas exchange their counts every second. A client can go slightly over its limit by what the other replicas served in that second.

## Versions

Making version `v2` of `orders` creates `orders-v2` below `/v2/`, with its own clients and state. Both are served side by side. When you publish the new one you can deprecate the older ones: their answers then carry a `Deprecation` header and a link to the new version.

## Check what callers send

A combined API can name the values it accepts. Any call that does not fit gets 400 before a service is called:

```yaml
request:
  path: { productId: { type: uuid } }
  query:
    state: { values: [NEW, PAID], default: NEW }
    minimum: { type: integer, min: 1 }
```

The types are `text`, `uuid`, `integer`, `boolean` and `date`. Use a value in a step with `{query.state}`. This works in `compositions/` files too.

## Block a caller

You can block a client, a user or an address range, with a reason and an end date. Blocks cover the APIs made at the gateway. They do not cover the services' own routes.

## Backups

The gateway keeps its APIs, clients, plans, usage and history in its own PostgreSQL database. `disaster-recovery/gateway/` has the backup, the restore script, a drill and a runbook. Usage is kept 90 days (`GATEWAY_USAGE_DAYS`).
