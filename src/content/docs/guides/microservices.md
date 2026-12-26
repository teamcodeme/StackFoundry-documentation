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

The project also has `infrastructure/docker/topology.generated.sh up`, which is meant to do this in one step. At the moment it does not pass the `.env` files to Compose, so it can stop with "required variable is missing". Use the loop above.

Two services that both publish PostgreSQL would clash, so service databases are not published on your machine.

## When a service is down

Its paths answer 503 within a few seconds and the others keep working. To check, stop one service and run:

```bash
bash tests/generated/gateway/partial-failure.generated.sh catalog
```
