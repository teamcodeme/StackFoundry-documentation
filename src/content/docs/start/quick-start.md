---
title: Quick start
description: Generate a book shop API, run it and call it.
---

You will write a small schema, generate an API from it, start it against PostgreSQL and create a book. You need the [CLI](/start/installation/) and Docker.

## 1. Describe the project

`stackfoundry init book-shop` writes a starter config and schema for you. This guide writes them by hand so you can see each part.

```bash
mkdir -p book-shop/config book-shop/jdl
cd book-shop
```

```yaml title="config/stackfoundry.config.yaml"
configVersion: 1
project:
  name: book-shop
  description: A small book shop API.
schema:
  - ../jdl
mode: api
backend:
  language: nodejs
  framework: nestjs
  provider: native
auth:
  mode: jwt
```

```jdl title="jdl/shop.jdl"
/** A book we sell. */
entity Book {
  title String required minlength(1) maxlength(200)
  isbn String required unique minlength(13) maxlength(13)
  price BigDecimal required min(0)
  format BookFormat required
  publishedOn LocalDate
}

entity Author {
  name String required maxlength(120)
}

enum BookFormat {
  HARDCOVER, PAPERBACK, EBOOK
}

relationship ManyToOne {
  Book{author(name) required} to Author
}

paginate Book with pagination
filter Book
```

Paths under `schema` are relative to the config file, which is why the folder is `../jdl`.

## 2. Check and generate

```bash
stackfoundry validate
stackfoundry inspect --format human
stackfoundry generate --dry-run
stackfoundry generate
```

`inspect` should end with `Generation ready: yes`. `--dry-run` lists what would be written without writing it.

Run `stackfoundry generate` again and it answers `Nothing changed.` This is a good moment to commit everything to Git, including `.stackfoundry/`.

## 3. Fill in the secrets

```bash
cp .env.example .env
```

Edit `.env` and set:

| Variable | Value |
|---|---|
| `POSTGRES_PASSWORD` | a password for the database owner |
| `APP_DB_PASSWORD` | a different password for the API's own role |
| `DATABASE_URL` | replace `CHANGE_ME` with the `APP_DB_PASSWORD` value |
| `JWT_SECRET` | the output of `openssl rand -base64 48` |

Use passwords made of letters and digits here, because they also go inside a URL. `.env` is ignored by Git; keep it that way.

## 4. Start the database and build

```bash
docker compose --env-file .env -f infrastructure/docker/compose.generated.yaml up -d --wait postgres
npm install
npm run build
```

The `--env-file .env` part matters: without it Compose reports missing variables.

## 5. Create the tables

The API does not read `.env` by itself, so load it into your shell first. Migrations run as the database owner, not as the API's limited role:

```bash
set -a; . ./.env; set +a
DATABASE_URL="postgres://$POSTGRES_USER:$POSTGRES_PASSWORD@localhost:5432/$POSTGRES_DB" npm run migration:run
```

## 6. Run it

```bash
npm start
```

| Address | What it is |
|---|---|
| `http://localhost:3000/api` | the API |
| `http://localhost:3000/api/docs` | interactive documentation (not in production) |
| `http://localhost:3000/api/health/ready` | readiness check |
| `http://localhost:9464/metrics` | Prometheus metrics |

## 7. Get a token and call the API

Every request needs a token. In `jwt` mode with an API-only project, your own identity service issues it. For local work, sign one yourself:

```js title="dev-token.mjs"
// Development only. Never ship this file.
import { createHmac } from 'node:crypto';

const now = Math.floor(Date.now() / 1000);
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const body = [
  encode({ alg: 'HS256', typ: 'JWT' }),
  encode({
    sub: 'dev-user',
    roles: ['ROLE_ADMIN'],
    iss: process.env.JWT_ISSUER,
    aud: process.env.JWT_AUDIENCE,
    iat: now,
    exp: now + 3600,
  }),
].join('.');
console.log(`${body}.${createHmac('sha256', process.env.JWT_SECRET).update(body).digest('base64url')}`);
```

In a second terminal, from the project folder:

```bash
set -a; . ./.env; set +a
TOKEN=$(node dev-token.mjs)

curl -s http://localhost:3000/api/authors \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Ursula K. Le Guin"}'
```

Copy the `id` from the answer into the next request:

```bash
curl -s http://localhost:3000/api/books \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"The Dispossessed","isbn":"9780061054884","price":"12.50","format":"PAPERBACK","authorId":"PASTE_THE_ID"}'

curl -s "http://localhost:3000/api/books?price.lt=20&sort=title,asc" \
  -H "Authorization: Bearer $TOKEN"
```

Prices are strings, so no precision is lost. Leave out the token and you get 401.

## Where to go next

- [Change the schema and regenerate](/project/regenerate/)
- [Add your own business rules](/project/customise/)
- [Decide who may do what](/guides/access-policies/)
- [Add a web app](/guides/web-apps/)
