---
title: WSO2 API Manager
description: Publish the generated API through WSO2 API Manager with an apictl project built from the contract.
---

StackFoundry can generate the files that WSO2 API Manager needs to publish your API. Turn it on in the config:

```yaml
integrations:
  apiManager: wso2
```

This writes `infrastructure/wso2/`, built from the same contract as the API. Every regeneration keeps it in step.

| File | What it is |
|---|---|
| `api.generated.yaml` | The API (`<Project>API` 1.0.0 at `/<project>`), one operation per contract operation |
| `swagger.generated.yaml` | The OpenAPI 3.0.3 contract, identical to `packages/contracts/openapi` |
| `deployment-environments.generated.yaml` | The gateway to deploy to (`Default`) |
| `import.generated.sh` | Lays the files out as an apictl project and imports it |
| `README.md` | Yours to extend: import steps, settings, recovery |

## Import

You need `apictl` 4.x, logged in to your API Manager.

```bash
apictl add env prod --apim https://apim.example.com
apictl login prod
WSO2_ENV=prod WSO2_BACKEND_URL=https://api.internal.example.com bash infrastructure/wso2/import.generated.sh
```

`WSO2_GATEWAY` picks another gateway environment (default `Default`). The backend origin is never stored in the files. The script writes it into a temporary params file and accepts only an https origin.

Each import creates a new revision, so you undo a bad import by deploying the previous revision.

## Security

- The API is imported as `CREATED` and `PRIVATE`. Nothing is public until you publish it in the Publisher.
- Operations the API serves without a token get `authType: None`. All others need an application token.
- The gateway uses https only, validates requests against the contract, and sends CORS headers for the API's own origins without credentials.
- Register your Keycloak realm or OIDC issuer as a Key Manager, so the gateway accepts the same tokens as the API.
- Keep the token on its way to the API: set `[apim.oauth_config] remove_outbound_auth_header = false` in `deployment.toml`. The API still checks every token, role, tenant and policy itself.
- Allow only the gateway to reach the backend origin.

## Not supported yet

- Gateway topologies, which already have their own gateway.
- A real WSO2 import is not part of the generated CI. The files follow the API Manager 4.6 apictl format.
