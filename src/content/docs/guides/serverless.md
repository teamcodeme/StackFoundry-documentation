---
title: Serverless (AWS Lambda and Google Cloud Run)
description: Deploy the generated API to AWS Lambda or Google Cloud Run, with secrets from the platform's secret store.
---

The API can run on a serverless platform instead of a server you keep running. `deployment.serverless` takes `aws-lambda` or `google-cloud-run`. [Go](/guides/go-backend/) services support `google-cloud-run`; NestJS services support both.

| | AWS Lambda | Google Cloud Run |
|---|---|---|
| Runs as | a handler with an adapter | the container image you already have |
| Messaging, search, cache, MongoDB | refused | supported |
| gRPC, database per tenant, web apps | refused | refused |

## AWS Lambda

Turn it on in the config:

```yaml
mode: api
deployment:
  serverless: aws-lambda
security:
  secrets:
    provider: aws-secrets-manager
```

With `security.level: high` (the default), the secret provider must be `aws-secrets-manager`.

### What you get

| File | Purpose |
|---|---|
| `apps/api/src/serverless/lambda.generated.ts` | The Lambda handler. It runs the same app as the HTTP server, with the same security headers, CORS list, validation and error format. |
| `infrastructure/serverless/template.generated.yaml` | An AWS SAM template: Node.js 22 on arm64, an HTTP API with throttling and access logs, private subnets, reserved concurrency, and a policy that can read only your secret. |
| `infrastructure/serverless/package.generated.sh` | Builds the bundle with production dependencies only. |
| `tests/generated/serverless/lambda.test.ts` | Calls the handler with API Gateway events, without AWS. |
| `disaster-recovery/runbooks/serverless-recovery.md` | Rollback, region loss and secret rotation. |

### Secrets

Put the secret settings from `.env.example` (`DATABASE_URL`, `JWT_SECRET` and the rest) into one Secrets Manager secret, as a JSON object:

```json
{ "DATABASE_URL": "postgres://...", "JWT_SECRET": "..." }
```

Pass its ARN as the `AppSecretsArn` parameter. The handler reads it once when an instance starts. A setting the template already sets, such as `NODE_ENV` or `CORS_ORIGINS`, is never replaced by the secret.

### Deploy

```sh
bash infrastructure/serverless/package.generated.sh
sam deploy --guided -t infrastructure/serverless/template.generated.yaml
```

Run database migrations before each deploy with `disaster-recovery/migrations/safe-migrate.generated.sh`. Lambda never runs them.

Each instance keeps its own database pool. Keep `ReservedConcurrency` (default 20) below your database's connection limit divided by the pool size, or put RDS Proxy in front of the database.

### Not supported on Lambda yet

The generator refuses these with a message: `mode: fullstack`, `deployment.kubernetes`, gateway topologies, messaging, search, the response cache, MongoDB documents, `api.grpc`, `tenancy.mode: database`, usage metering and scheduled jobs.

## Google Cloud Run

```yaml
mode: api
deployment:
  serverless: google-cloud-run
security:
  secrets:
    provider: gcp-secret-manager
```

The generator writes the service, a migration job and a deploy script to `infrastructure/serverless/`. The script fills in what differs between environments, makes a backup, runs the migration job, and replaces the service only when the job succeeded. Run it with `--render` first: it then prints the files and changes nothing. It stops and names any setting that is missing; the runbook explains them.

- The image is named by digest and every secret by version, so a new instance cannot start with other code or another password.
- With messaging, search, usage metering or scheduled jobs, one instance always runs. Without them the service goes down to zero.
- Only the migration job can read the database owner's password. The service cannot.
- For files in Google Cloud Storage, set `STORAGE_ENDPOINT` to `https://storage.googleapis.com`. Uploads then use the checksum that its S3-compatible interface documents (`STORAGE_CHECKSUM`).

`disaster-recovery/runbooks/serverless-recovery.md` covers a bad deploy, the loss of a region and a leaked secret.

:::caution
This is tested without a Google account: the API starts with exactly the settings of the service, and the rendered files are checked. It has not been deployed to a real Google project, and no file was uploaded to a real Cloud Storage bucket.
:::
