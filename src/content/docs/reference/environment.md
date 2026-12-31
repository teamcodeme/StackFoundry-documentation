---
title: Environment variables
description: Runtime settings of a generated API.
---

These configure the running API. Your project's `.env.example` lists the ones you normally need. The API checks all of them at start and stops with a clear message if one is wrong.

`npm start` does not read `.env`. Load it into the shell, or let your platform set the variables.

"Production" means `NODE_ENV=production`. `<project>` is your project's name. Only the sections for features you use apply.

## Application

| Variable | Default | Notes |
|---|---|---|
| `NODE_ENV` | `development` | or `test`, `production` |
| `PORT`, `HOST` | `3000`, `0.0.0.0` | |
| `TRUST_PROXY` | `false` | the number of proxies in front of the API (`true` means 1); set it only behind your own proxies |
| `CORS_ORIGINS` | from the config | comma-separated; no wildcards; https only (http outside production), except `capacitor://localhost` for [Ionic apps](/guides/ionic/) |
| `API_DOCS_ENABLED` | `true`, but `false` in production | cannot be switched on in production |
| `RATE_LIMIT_PER_MINUTE` | `300` | `600` at standard security |

## Database

| Variable | Default | Notes |
|---|---|---|
| `DATABASE_URL` | required | the API's limited role |
| `DATABASE_SSL` | `true` in production | |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | `true` | must be `true` in production |
| `DATABASE_SSL_EXEMPT_PRIVATE_NETWORK` | `false` | allows no TLS on a private network |
| `DATABASE_POOL_SIZE` | `10` | 1 to 200 |
| `DATABASE_STATEMENT_TIMEOUT_MS` | `15000` | |
| `DATABASE_MIGRATIONS_RUN` | `false` in production | migrate at start; needs the owner role |

With one database per tenant:

| Variable | Default | Notes |
|---|---|---|
| `TENANT_DATABASE_URL` | `DATABASE_URL` | server and role for tenant databases |
| `TENANT_DATABASE_CACHE` | `50` | tenants with open connections |
| `TENANT_DATABASE_POOL_SIZE` | `3` | connections per tenant |
| `TENANT_MOVE_GRACE_MS` | `5000` | `hybrid` only: how long `tenants:move` waits for requests that began before the move (0 to 60000) |

## Sign-in

| Variable | Default | Notes |
|---|---|---|
| `JWT_SECRET` | | 32 bytes or more; use this or `JWT_JWKS_URL` |
| `JWT_JWKS_URL` | | not with the built-in sign-in |
| `JWT_ISSUER`, `JWT_AUDIENCE` | `<project>`, `<project>-api` | |
| `OIDC_ISSUER_URL`, `OIDC_AUDIENCE` | required for `keycloak` and `oidc` | |
| `OIDC_JWKS_URL` | worked out from the issuer | set it for most `oidc` providers |
| `KEYCLOAK_CLIENT_ID` | `OIDC_AUDIENCE` | whose client roles to read |
| `AUTH_CLOCK_TOLERANCE_SECONDS` | `30` | 0 to 300 |

With the built-in sign-in:

| Variable | Default | Notes |
|---|---|---|
| `AUTH_ACCESS_TOKEN_SECONDS` | `600` | 60 to 3600 |
| `AUTH_SESSION_HOURS` | `12` | 1 to 720 |
| `RATE_LIMIT_LOGIN_PER_MINUTE` | `10` | |

## Logs

| Variable | Default | Notes |
|---|---|---|
| `APP_ENVIRONMENT` | `NODE_ENV` | the name of this deployment, such as `staging` |
| `LOG_FORMAT` | `json` in production, else `text` | |
| `LOG_LEVEL` | `info` | `error`, `warn`, `info` or `debug` |
| `LOG_REQUESTS` | `true` | one line for each answered request |

## Scheduled jobs

With `jobs: true`.

| Variable | Default | Notes |
|---|---|---|
| `JOBS_SCHEDULER` | `true` | `false`: this process starts no jobs by itself |
| `JOBS_TRIGGER_TOKEN` | | 32 characters or more; turns on `POST /api/jobs/run-due` |
| `JOBS_CONCURRENCY` | `5` | runs at the same time in one process |
| `JOBS_POLL_MS` | `5000` | 100 to 60000 |
| `JOBS_LEASE_MS` | `60000` | when a run counts as abandoned |
| `JOBS_RETRY_MS` | `30000` | wait before the second attempt; longer each time |
| `JOBS_RETENTION_DAYS` | `30` | how long ended runs are kept |

## Access rules

With `security.accessRules: true`.

| Variable | Default | Notes |
|---|---|---|
| `ACCESS_RULES_REFRESH_MS` | `5000` | how old the rules in memory may be before they are read again |

## Broadcasts

With `tenancy.federation: true` and a `@Federated` entity that has a unique field.

| Variable | Default | Notes |
|---|---|---|
| `BROADCAST_WORKER` | `true` | `false`: this process stores broadcasts but delivers none |
| `BROADCAST_CONCURRENCY` | `5` | tenants at the same time in one process |
| `BROADCAST_POLL_MS` | `2000` | how often a process looks for waiting deliveries |
| `BROADCAST_RETRY_MS` | `10000` | wait before the first new try; it grows with each one |
| `BROADCAST_RETENTION_DAYS` | `30` | how long finished broadcasts are kept |

## Questions in plain language

With `ai.provider`.

| Variable | Default | Notes |
|---|---|---|
| `AI_API_KEY` | | without it `/api/ask` answers 503 (a local `openai-compatible` server may need none) |
| `AI_MODEL` | `claude-opus-5-6` with `anthropic` | required with `openai-compatible` |
| `AI_BASE_URL` | the Claude API with `anthropic` | required with `openai-compatible`; `https://` in production |
| `AI_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | `true` allows `http://` to a model server that only your private network reaches |
| `AI_EFFORT` | `low` with `anthropic` | `low`, `medium`, `high`, `xhigh`, `max`, or empty for a model without this setting |
| `AI_TIMEOUT_MS` | `25000` | time for one question |
| `AI_CONCURRENCY` | `4` | questions at the same time in one process |
| `AI_REQUESTS_PER_MINUTE` | `10` | for each caller |

## Offline clients

With `offline.entities`.

| Variable | Default | Notes |
|---|---|---|
| `SYNC_RETENTION_DAYS` | `90` | how long a device may be away before it has to fetch everything again |

## Metrics and tracing

| Variable | Default | Notes |
|---|---|---|
| `METRICS_ENABLED` | `true` | |
| `METRICS_PORT`, `METRICS_HOST` | `9464`, `0.0.0.0` | never the same port as the API |
| `METRICS_TOKEN` | | 32 characters or more; needed in production |
| `METRICS_AUTH_EXEMPT_PRIVATE_NETWORK` | `false` | allows no token |
| `STATSD_HOST` | | turns on the DogStatsD push; a host name or IP address |
| `STATSD_PORT` | `8125` | |
| `STATSD_PREFIX` | | lower case, ending with a dot, such as `bookshop.` |
| `STATSD_INTERVAL_MS` | `10000` | 1000 to 60000 |
| `METERING_ENABLED` | `true` | only with `observability.metering: true` |
| `METERING_FLUSH_MS` | `10000` | 100 to 300000 |
| `METERING_RETENTION_DAYS` | `400` | 1 to 3650 |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | | https in production |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS` | | `key=value`, comma-separated |
| `OTEL_SERVICE_NAME` | `<project>-api` | |
| `TRACING_ENABLED` | `true` | |
| `TRACING_SAMPLE_RATIO` | `1`, but `0.1` in production | 0 to 1 |
| `TRACING_TRUST_PARENT` | `false` in production | `true` behind a proxy you trust |
| `TRACING_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |

## Cache

| Variable | Default | Notes |
|---|---|---|
| `CACHE_URL` | | no cache without it; `rediss://` with a password in production |
| `CACHE_ENCRYPTION_KEY` | | `openssl rand -base64 32` |
| `CACHE_TTL_SECONDS` | `60` | 1 to 3600 |
| `CACHE_KEY_PREFIX` | `sf:<project>` | |
| `CACHE_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |

`CACHE_PASSWORD`, `MESSAGING_PASSWORD` and `SEARCH_PASSWORD` are used by the Compose file only.

## Messaging

| Variable | Default | Notes |
|---|---|---|
| `MESSAGING_URL` | | `tls://` for NATS or `mqtts://` in production |
| `MESSAGING_TLS_CA_FILE` | | your own certificate authority |
| `MESSAGING_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |
| `MESSAGING_SUBJECT_PREFIX` | `sf.<project>` | |
| `MESSAGING_STREAM` | from the prefix | NATS only |
| `MESSAGING_STREAM_MAX_AGE_HOURS` | `168` | NATS only |
| `MESSAGING_PUBLISH_TIMEOUT_MS` | `2000` | |
| `MESSAGING_RELAY_ENABLED` | `true` | |
| `MESSAGING_RELAY_INTERVAL_MS` | `500` | |
| `MESSAGING_RELAY_BATCH_SIZE` | `100` | |
| `MESSAGING_OUTBOX_RETENTION_HOURS` | `168` | how far back you can replay |

Live streams, over both SSE and WebSocket:

| Variable | Default | Notes |
|---|---|---|
| `MESSAGING_SSE_MAX_CONNECTIONS` | `1000` | per API instance |
| `MESSAGING_SSE_MAX_PER_CALLER` | `5` | |
| `MESSAGING_SSE_MAX_SECONDS` | `900` | then the client reconnects |
| `MESSAGING_SSE_RESUME_MAX` | `1000` | missed events to send again; `0` is off |

Consumers and sagas:

| Variable | Default | Notes |
|---|---|---|
| `MESSAGING_CONSUMERS_ENABLED` | `true` | |
| `MESSAGING_CONSUMER_MAX_DELIVER` | `5` | attempts before parking |
| `MESSAGING_CONSUMER_RETRY_MS` | `1000` | first delay |
| `MESSAGING_CONSUMER_ACK_WAIT_MS` | `30000` | |
| `MESSAGING_INBOX_RETENTION_HOURS` | `336` | keep it longer than the sources' outbox |
| `SAGAS_ENABLED` | `true` | |
| `SAGA_POLL_MS` | `1000` | |
| `SAGA_MAX_ATTEMPTS` | `5` | |
| `SAGA_RETRY_MS` | `1000` | first delay |
| `SAGA_LEASE_MS` | `60000` | longer than your slowest step |
| `SAGA_BATCH_SIZE` | `20` | |
| `SAGA_RETENTION_HOURS` | `336` | |

## Search

| Variable | Default | Notes |
|---|---|---|
| `SEARCH_URL` | | https in production |
| `SEARCH_API_KEY` | | better than a password in the address |
| `SEARCH_INDEX_PREFIX` | `<project>` | |
| `SEARCH_TIMEOUT_MS` | `3000` | |
| `SEARCH_INDEXER_ENABLED` | `true` | |
| `SEARCH_INDEXER_INTERVAL_MS` | `1000` | |
| `SEARCH_INDEXER_BATCH_SIZE` | `200` | |
| `SEARCH_REFRESH` | `false` | for tests |
| `SEARCH_TLS_CA_FILE` | | |
| `SEARCH_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |

## File storage

With `integrations.storage: s3`. See [File storage](/guides/file-storage/).

| Variable | Default | Notes |
|---|---|---|
| `STORAGE_BUCKET` | | required |
| `STORAGE_ENDPOINT` | | empty for AWS S3; https in production |
| `STORAGE_PUBLIC_ENDPOINT` | | the address in download links, if clients reach storage elsewhere |
| `STORAGE_REGION` | `us-east-1` | |
| `STORAGE_ACCESS_KEY_ID` | | set both keys or neither (neither uses the platform role) |
| `STORAGE_SECRET_ACCESS_KEY` | | |
| `STORAGE_FORCE_PATH_STYLE` | `true` with an endpoint | |
| `STORAGE_CHECKSUM` | `md5` for `storage.googleapis.com`, else `sha256` | how the store checks an upload |
| `STORAGE_URL_TTL_SECONDS` | `60` | at most 900 |
| `STORAGE_SERVER_SIDE_ENCRYPTION` | `AES256` on AWS, `none` with an endpoint | or `aws:kms` |
| `STORAGE_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |

## MongoDB

| Variable | Default | Notes |
|---|---|---|
| `MONGO_URL` | required | `tls=true` and credentials in production |
| `MONGO_DATABASE` | `<project>` | |
| `MONGO_MAX_POOL_SIZE` | `20` | |
| `MONGO_TIMEOUT_MS` | `5000` | |
| `MONGO_TLS_CA_FILE` | | |
| `MONGO_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |

## GraphQL

| Variable | Default | Notes |
|---|---|---|
| `GRAPHQL_INTROSPECTION` | `false` in production | |
| `GRAPHQL_MAX_QUERY_LENGTH` | `8000` | characters |
| `GRAPHQL_MAX_DEPTH` | `6` | |
| `GRAPHQL_MAX_FIELDS` | `200` | |
| `GRAPHQL_MAX_ROOT_FIELDS` | `10` | |

## gRPC

| Variable | Default | Notes |
|---|---|---|
| `GRPC_ENABLED` | `false` | |
| `GRPC_HOST` | `127.0.0.1`, but `0.0.0.0` in production | |
| `GRPC_PORT` | `50051` | |
| `GRPC_TLS_CERT_FILE`, `GRPC_TLS_KEY_FILE` | | needed in production |
| `GRPC_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |
| `GRPC_WEB_ENABLED` | `false` | gRPC-Web for browsers on the HTTP port |

## Serverless (AWS Lambda)

| Variable | Default | Notes |
|---|---|---|
| `APP_SECRETS_ARN` | | Secrets Manager secret with the secret settings as a JSON object; read once per instance; never replaces a variable that is already set |

## References between services

| Variable | Default | Notes |
|---|---|---|
| `REFERENCE_<SERVICE>_URL` | `http://<service>-api:3000` | https in production |
| `REFERENCE_<SERVICE>_GRPC_ADDR` | `<service>-api:50051` | used when the other service has gRPC |
| `REFERENCES_TIMEOUT_MS` | `3000` | |
| `SERVICE_CLIENT_SECRET` | | the service's own Keycloak client secret, 32+ characters |
| `SERVICE_TOKEN_URL` | | the Keycloak token endpoint for the service account |
| `REFERENCES_TLS_EXEMPT_PRIVATE_NETWORK` | `false` | |

## Gateway that finds services in Kubernetes

Set on the composer. The Helm chart fills in the namespaces.

| Variable | Default | Notes |
|---|---|---|
| `GATEWAY_DISCOVERY_NAMESPACES` | | namespaces to look in, separated by commas; works inside Kubernetes only |
| `GATEWAY_DISCOVERY_MS` | `30000` | time between two searches |
| `COMPOSER_DISCOVERY_CLIENT_SECRET` | | secret of the Keycloak client `composer-discovery`, 32+ characters |

## Backup and recovery scripts

| Variable | Used for |
|---|---|
| `BACKUP_AGE_RECIPIENT` | public key that encrypts backups |
| `BACKUP_AGE_IDENTITY` | file with the private key, for restoring |
| `BACKUP_S3_URI` | where the offsite copy goes |
| `BACKUP_MODE` | `base` for a base backup |
| `BACKUP_DIR` | local folder |
| `BACKUP_REQUIRE_OFFSITE` | `false` for a local trial only |
| `RESTORE_CONFIRM` | name of the database, or id of the tenant, to replace |
| `WAL_ARCHIVE_DIR` | archived write-ahead log |
| `DRILL_ADMIN_URL` | scratch server for the drill |
| `MIGRATION_VERIFY_DATABASE_URL` | empty database to check the backup in |
| `MIGRATION_ON_FAILURE` | `revert` (default), `restore` or `none` |
| `EXPORT_AGE_RECIPIENT` | public key for a tenant export |
