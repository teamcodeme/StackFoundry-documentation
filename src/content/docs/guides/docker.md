---
title: Docker Compose
description: Run the database, the supporting services or everything in containers.
---

Run these commands from the project root, after you have filled in `.env`:

```bash
# Only the database, with the API on your machine
docker compose --env-file .env -f infrastructure/docker/compose.generated.yaml up -d --wait postgres

# Everything
docker compose --env-file .env -f infrastructure/docker/compose.generated.yaml up -d --build
```

:::caution
Do not leave out `--env-file .env`. The generated README does, and Compose then stops with "required variable is missing".
:::

The full setup runs a one-time `migrate` container as the database owner, and then the API with its limited role.

| Service | On your machine |
|---|---|
| API | `127.0.0.1:3000` |
| Web app | `127.0.0.1:8080` |
| PostgreSQL | `127.0.0.1:5432` |
| Cache, broker, search, metrics | not reachable, on purpose |

## Reach the other services from your machine

If you run the API with `npm start` and want the broker or cache too, publish their ports yourself. The override file is yours:

```yaml title="infrastructure/docker/compose.override.yaml"
services:
  cache:
    ports: ["127.0.0.1:6379:6379"]
  nats:
    ports: ["127.0.0.1:4222:4222"]
```

Compose does not pick it up by itself here. Name both files:

```bash
docker compose --env-file .env \
  -f infrastructure/docker/compose.generated.yaml \
  -f infrastructure/docker/compose.override.yaml up -d cache nats
```

## Stop

```bash
docker compose --env-file .env -f infrastructure/docker/compose.generated.yaml down
```

Data stays in volumes. Adding `--volumes` deletes the database.

:::note
Building the full set of images was not tested while writing this page. The database service, and running the API outside a container, were.
:::
