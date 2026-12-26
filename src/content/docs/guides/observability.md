---
title: Metrics and tracing
description: Watch the application with Prometheus and OpenTelemetry.
---

## Metrics

Metrics are on by default, at `http://<host>:9464/metrics`. That is a separate port, so your public address never exposes them.

In production, set `METRICS_TOKEN` (at least 32 characters) and let Prometheus send it as a bearer token. If only your monitoring network can reach the port, set `METRICS_AUTH_EXEMPT_PRIVATE_NETWORK=true` instead. The API refuses to start in production without one of them.

| Metric | Tells you |
|---|---|
| `http_server_request_duration_seconds` | request rate, errors and speed by route |
| `stackfoundry_security_events_total` | failed sign-ins and refused requests |
| `stackfoundry_outbox_pending_events` | events waiting for the broker |
| `stackfoundry_outbox_oldest_pending_age_seconds` | how long the oldest one has waited |
| `stackfoundry_backup_last_success_timestamp_seconds` | when the last backup succeeded |

The backup metric is written to a file, `backup.prom`, for the node_exporter textfile collector.

## Datadog and StatsD

To push the same metrics to a Datadog agent, or any StatsD server that reads tags, set `STATSD_HOST`:

```bash
STATSD_HOST=datadog-agent
STATSD_PREFIX=bookshop.
```

Every 10 seconds the API sends them over UDP in DogStatsD format. Counters and histogram counts and sums are sent as the change since the last push, gauges as values, and labels as tags such as `route:/api/books/:id`. Tags never contain ids. The push also works with `METRICS_ENABLED=false`. UDP is not encrypted, so run the agent on the same node or pod network.

## Usage metering

To count usage per tenant, caller and route, turn on metering:

```yaml
observability:
  metering: true
```

The API counts each request by hour, tenant, the caller's token subject and the route template (such as `GET /api/books/:id`). Health checks are not counted. The counts are kept in memory and written to the `usage_counter` table every 10 seconds, so a request never waits for them. A crash can lose the counts of the last 10 seconds.

A tenant is charged only when the caller is a verified member. Sending a tenant header is not enough.

| Endpoint | Who | Shows |
|---|---|---|
| `GET /api/admin/usage?from=&to=&groupBy=route` | administrators | their own tenant (or the whole app with single tenancy), grouped by `route`, `subject` or `hour` |
| `GET /api/platform/usage?groupBy=tenant&tenant=` | platform administrators | every tenant, grouped by `tenant`, `route`, `subject` or `hour` |

Each group has the number of requests, client errors, server errors and the mean duration. A range may span at most 400 days, and the default is the last 24 hours. Reading a report is written to the audit log. Rows older than `METERING_RETENTION_DAYS` are deleted. Metering is not available on [AWS Lambda](/guides/serverless/).

## Alerts

Load `infrastructure/monitoring/alerts.generated.yaml` into Prometheus. It covers an API that is down, slow or failing, many refused sign-ins, late or missing backups, and events piling up. Each alert names the runbook to follow.

## Tracing

```yaml
observability:
  tracing: true
```

Then point it at an OpenTelemetry collector:

```bash
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=https://collector.example.com:4318/v1/traces
```

Put credentials in `OTEL_EXPORTER_OTLP_TRACES_HEADERS`, not in the address. In production one in ten requests is traced; change that with `TRACING_SAMPLE_RATIO`.

Traces contain the method, route and status. They contain no addresses, ids, users or request bodies. With messaging, a trace continues from the request to the published event. Database queries are not shown separately yet.
