---
title: gRPC
description: A read-only, typed API for other services.
---

```yaml
api:
  grpc: true
```

The contract is written to `packages/contracts/proto/api.generated.proto`. It has `Get<Entity>` and `List<Entities>` for each entity.

The listener is off until you set `GRPC_ENABLED=true`. It then uses port 50051. Production needs `GRPC_TLS_CERT_FILE` and `GRPC_TLS_KEY_FILE`.

Send the token as `authorization: Bearer <token>` metadata, and the tenant as `x-tenant-id` in a multi-tenant project. Roles, rows and hidden fields work as in REST.

Field numbers in the contract come from field names. Adding or reordering fields never changes the others, so existing clients keep working. Renaming a field does change its number.

## Limits

- read-only, with no streaming or reflection service
- tenancy `single` or `shared`

The listener also answers the standard `grpc.health.v1` health check.

## From a browser (gRPC-Web)

Browsers can't call the gRPC listener directly. Set `GRPC_WEB_ENABLED=true` and the API also answers gRPC-Web on its normal HTTP port, at `/api/grpc-web/<package>.<Service>/<Method>`. Use `https://<api>/api/grpc-web` as the base URL of a client generated from the same `.proto` file, for example with `protoc-gen-grpc-web` or Connect-ES in gRPC-Web mode. No Envoy proxy is needed.

The same checks run as on the listener: token, tenant, permissions, hidden fields and rate limit. It takes one message per call (no streaming), at most 64 KiB, in binary or base64 text. Browsers on other sites need their origin in `CORS_ORIGINS`. It works without `GRPC_ENABLED`.

## Between services

In a project with several services, a service checks references to another service over gRPC when that service has `api.grpc: true`. The address is `REFERENCE_<SERVICE>_GRPC_ADDR` (by default `<service>-api:50051`). Calls have a deadline, retry twice when the other service is unavailable, and stop trying for a short time after repeated failures. On Kubernetes, only services that call another service may reach its gRPC port.
