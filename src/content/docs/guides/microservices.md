---
title: Several services
description: Split a schema over services behind one gateway.
---

Describe the services in JDL. Each entity belongs to exactly one.

```jdl
application {
  config {
    baseName gateway
    applicationType gateway
    serverPort 8080
  }
  entities *
}

application {
  config {
    baseName catalog
    applicationType microservice
    serverPort 8081
  }
  entities Category, Product
}

application {
  config {
    baseName orders
    applicationType microservice
    serverPort 8082
  }
  entities PurchaseOrder, OrderLine
}
```

`entities *` on the gateway means "whatever no microservice lists". If every entity has a service, the gateway only routes.

The config needs `mode: api`, `auth.mode: keycloak` or `oidc`, and single tenancy.

## What you get

- `apps/gateway/`: an nginx gateway that knows which service owns each path. It limits request rates and hides everything else.
- `services/catalog/`, `services/orders/`: complete projects, each with its own database, migrations, tests, backups and recovery plan.

One `stackfoundry plan` or `generate` at the root covers all of them. If one part is blocked, nothing is written.

## Refer to another service

```jdl
relationship ManyToOne {
  OrderLine{product required} to Product
}
```

This is allowed one way only, as `ManyToOne` or `OneToOne`, with no display field. `OrderLine` stores a `productId`. On each write, the orders service asks the catalog service whether the caller can read that product:

| Catalog says | The write gets |
|---|---|
| it exists | accepted |
| not found, or not allowed | 400 |
| no answer | 503, and nothing is stored |

Deleting a product later leaves its id on old order lines. `disaster-recovery/federation/check-references.generated.sh` lists such ids.

## Service accounts

Each service has its own Keycloak client for calls it makes with no user behind them. The realm import in `infrastructure/keycloak/realm.generated.json` creates the clients and gives each one only the read roles it needs, such as `service:product:read`. Set `SERVICE_CLIENT_SECRET` (32 characters or more) and `SERVICE_TOKEN_URL` in the service's `.env`.

## Composed APIs

A file in `compositions/<name>.composition.yaml` builds a new API from calls to one or more services. The composer service runs it behind the gateway at `/api/compose/...`:

```yaml
name: product-sales
method: GET
path: /products/{productId}/sales
exposure: authenticated
rateLimit: { perMinute: 60 }
steps:
  product: { service: catalog, call: "GET /api/products/{path.productId}" }
  lines:
    service: orders
    call: GET /api/order-lines
    query: { productId.equals: "{product.id}", size: 100 }
    optional: true
response:
  product: { id: "{product.id}", name: "{product.name}" }
  lineCount: "{count(lines.items)}"
```

Only the fields under `response` leave the composer. Callers need the Keycloak role `api:<name>`. A step with `as: service` calls with the composer's own account, and `clients` lists machines that may call the API with client credentials.

`exposure: open` publishes the API at `/open/...` without a token. It must read with `as: service`, and it is rate limited per client address and audited. Use it only for data you would show anyone.

To make, open and close APIs without generating again, and to give partners access, use the [managed gateway](/guides/managed-gateway/).

For a process that changes several services, use [events](/guides/events/) and [sagas](/guides/sagas/).

## Run it locally

You need an identity provider that the containers can reach. Fill in one `.env` per service, then:

```bash
for s in catalog orders; do cp "services/$s/.env.example" "services/$s/.env"; done
# edit both files, then start the gateway first: it creates the shared network
docker compose -f infrastructure/docker/compose.generated.yaml up -d --build
for s in catalog orders; do
  docker compose --env-file "services/$s/.env" \
    -f "services/$s/infrastructure/docker/compose.generated.yaml" up -d --build
done
GATEWAY_URL=http://127.0.0.1:8080 bash tests/generated/gateway/smoke.generated.sh
```

`infrastructure/docker/topology.generated.sh up` does the same in one step and passes each service's `.env` file to Compose.

Two services that both publish PostgreSQL would clash, so service databases are not published on your machine.

## When a service is down

Its paths answer 503 within a few seconds and the others keep working. To check, stop one service and run:

```bash
bash tests/generated/gateway/partial-failure.generated.sh catalog
```
