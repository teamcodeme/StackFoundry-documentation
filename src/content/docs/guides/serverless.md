---
title: Serverless (AWS Lambda)
description: Deploy the generated API to AWS Lambda behind an API Gateway HTTP API, with secrets from Secrets Manager.
---

The API can run on AWS Lambda instead of a long-running server. Turn it on in the config:

```yaml
mode: api
deployment:
  serverless: aws-lambda
security:
  secrets:
    provider: aws-secrets-manager
```

With `security.level: high` (the default), the secret provider must be `aws-secrets-manager`.

## What you get

| File | Purpose |
|---|---|
| `apps/api/src/serverless/lambda.generated.ts` | The Lambda handler. It runs the same app as the HTTP server, with the same security headers, CORS list, validation and error format. |
| `infrastructure/serverless/template.generated.yaml` | An AWS SAM template: Node.js 22 on arm64, an HTTP API with throttling and access logs, private subnets, reserved concurrency, and a policy that can read only your secret. |
| `infrastructure/serverless/package.generated.sh` | Builds the bundle with production dependencies only. |
| `tests/generated/serverless/lambda.test.ts` | Calls the handler with API Gateway events, without AWS. |
| `disaster-recovery/runbooks/serverless-recovery.md` | Rollback, region loss and secret rotation. |

## Secrets

Put the secret settings from `.env.example` (`DATABASE_URL`, `JWT_SECRET` and the rest) into one Secrets Manager secret, as a JSON object:

```json
{ "DATABASE_URL": "postgres://...", "JWT_SECRET": "..." }
```

Pass its ARN as the `AppSecretsArn` parameter. The handler reads it once when an instance starts. A setting the template already sets, such as `NODE_ENV` or `CORS_ORIGINS`, is never replaced by the secret.

## Deploy

```sh
bash infrastructure/serverless/package.generated.sh
sam deploy --guided -t infrastructure/serverless/template.generated.yaml
```

Run database migrations before each deploy with `disaster-recovery/migrations/safe-migrate.generated.sh`. Lambda never runs them.

Each instance keeps its own database pool. Keep `ReservedConcurrency` (default 20) below your database's connection limit divided by the pool size, or put RDS Proxy in front of the database.

## Not supported on Lambda yet

The generator refuses these with a message: `mode: fullstack`, `deployment.kubernetes`, gateway topologies, messaging, search, the response cache, MongoDB documents, `api.grpc`, `tenancy.mode: database` and usage metering.
