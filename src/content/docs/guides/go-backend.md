---
title: Go backend
description: Generate a Go service with the same API as the NestJS one, and add your own rules to it.
---

StackFoundry can write the service in Go instead of NestJS. The API contract, the tables, the settings, the security rules and the recovery scripts are the same. Go gives you one small program: the container image is about 12 MB and starts at once.

The Go backend is not complete yet. See [what it has today](#what-it-has-today) before you choose it.

## Turn it on

```yaml
backend:
  language: golang
  framework: gin
  provider: native
```

You need Go 1.27, and Node 22 for the tests and the contract checks. The running service needs no Node.

```sh
stackfoundry generate
npm install
npm run build
npm run migration:run
npm start
```

The generated README has the full steps, with the settings that must be there first.

## Where things are

| Path in `apps/api` | What it is | Who writes it |
|---|---|---|
| `internal/modules/<domain>/<entity>/<entity>.generated.go` | the type and the description of an entity | StackFoundry |
| `internal/modules/<domain>/<entity>/<entity>.go` | your rules about the entity | you |
| `internal/app/extensions.go` | your own routes | you |
| `internal/app/event-handlers.go` | what you do about the events of other services | you |
| `internal/app/sagas.go` | your [sagas](/guides/sagas/) | you |
| `internal/security/policy-extensions.go` | your changes to permissions | you |
| `internal/database/migrations/` | one SQL file per migration | StackFoundry |
| `internal/platform/` | the code that all services share, with its tests | StackFoundry |

Regeneration never overwrites the files that are yours.

## Add a rule

A rule gets the typed record. `BeforeSave` runs in the transaction, after all checks. An error undoes the whole request and decides the answer.

```go
func rules() record.Rules[Product] {
	return record.Rules[Product]{
		BeforeSave: func(_ context.Context, _ pgx.Tx, before, after *Product) error {
			if before != nil && before.Name != after.Name {
				return problem.Conflict("A product keeps its name.")
			}
			return nil
		},
	}
}
```

`BeforeDelete` works the same way. `AfterCommit` runs once the change is stored.

## Migrations

| Command | What it does |
|---|---|
| `apps/api/bin/api migrate` | applies what is pending |
| `apps/api/bin/api migrate --status` | shows it and changes nothing |
| `apps/api/bin/api migrate --revert 1` | takes back the last one |

In production use `disaster-recovery/migrations/safe-migrate.generated.sh`. It makes a backup and restores it as a check before it migrates.

## Tenants and the database role

With `tenancy.mode: shared`, PostgreSQL itself keeps the records of tenants apart. It skips this protection for superusers and for roles with `BYPASSRLS`, without a warning. So the service refuses to start with such a role in `DATABASE_URL`. Use the application role `app`, which the generated Compose file makes.

`npm test` is different: it makes a database and a role of its own, so there `DATABASE_URL` needs a role with `CREATEDB` and `CREATEROLE`.

## Patterns

A `pattern` in the schema is a JavaScript expression, because web clients use it too. StackFoundry writes it for Go with the same meaning. Look-ahead, look-behind and back-references do not exist in Go, so `generate` refuses them and names the field.

## What it has today

- REST: lists, filters, [record tools](/guides/record-tools/), reports and bulk changes
- sign-in with `jwt`, `keycloak` or `oidc`, and [access policies](/guides/access-policies/)
- one tenant, or [many tenants](/guides/multi-tenancy/) in shared tables (`tenancy.mode: shared`), in a schema each (`schema`), in a database each (`database`), or with a database for some of them (`hybrid`), with quotas and with restore and export of one tenant
- [reads and broadcasts across tenants](/guides/multi-tenancy/) for the platform operator (`tenancy.federation`)
- [events](/guides/events/) over NATS or MQTT, [event handlers](/guides/event-consumers/), sagas, and live updates over SSE and WebSocket
- the read-only [gRPC](/guides/grpc/) API with its health check, and gRPC-Web for browsers
- [MessagePack](/project/rest-api/) next to JSON, and [access rules](/guides/access-policies/) that administrators change while the service runs
- [scheduled jobs](/guides/scheduled-jobs/): write them in `internal/app/jobs.go`; each time runs once over all replicas
- the [response cache](/guides/cache/), encrypted and apart per tenant, and one rate limit for all replicas
- [files](/guides/file-storage/) in an S3-compatible bucket
- [MongoDB documents](/guides/mongodb/) for `@Document` entities, next to the tables in PostgreSQL
- full-text [search](/guides/search/) with Elasticsearch
- the read-only [GraphQL](/guides/graphql/) API
- [questions in plain language](/guides/questions/) through the Claude API or a server with the OpenAI chat completions API
- [offline clients](/guides/offline/), with the same SDK as for NestJS
- [Kubernetes](/guides/kubernetes/) with the same Helm chart, network rules and cluster-loss drill as NestJS
- [Google Cloud Run](/guides/serverless/#google-cloud-run) with the same service, migration job and deploy script as NestJS
- [several services](/guides/microservices/) behind the gateway, which check references to records of each other over gRPC or REST
- audit log, drafts, soft delete, read receipts
- metrics, StatsD, logs, alert rules and the live system status, [usage metering](/guides/observability/#usage-metering) and [tracing](/guides/observability/#tracing)
- encrypted backups, restore, drills, and safe regeneration after a schema change

Not yet: AWS Lambda and full-stack projects. `generate` refuses these for Go and names the setting. NestJS has both.

A project cannot switch from NestJS to Go in place, because the migration files have another form.
