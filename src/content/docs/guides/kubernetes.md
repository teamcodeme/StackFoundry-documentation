---
title: Kubernetes
description: Install the generated Helm chart, or try it on a local cluster.
---

```yaml title="config/stackfoundry.config.yaml"
deployment:
  kubernetes: true
security:
  secrets:
    provider: kubernetes   # or vault, aws-secrets-manager, gcp-secret-manager, azure-key-vault
```

At high security, `env` is not accepted as the secret provider on Kubernetes.

This works for NestJS and [Go](/guides/go-backend/) services. A Go image has no shell and runs as user 65532; everything else is the same.

You get a Helm chart in `deploy/helm/<project>/`, a namespace manifest, scripts for a local cluster, and a project-specific guide in `docs/kubernetes.generated.md`.

## Try it locally

You need Docker, kind, kubectl, Helm and OpenSSL:

```bash
bash deploy/kind/up.generated.sh up      # create, install and check
bash deploy/kind/up.generated.sh check   # check again
bash deploy/kind/up.generated.sh down    # delete the cluster
```

This uses throwaway databases and random secrets. It is for testing only.

## Install on a real cluster

1. **Build and push the images** to your registry with a fixed tag. `latest` is refused.
2. **Provide databases.** The chart does not install PostgreSQL. Use a managed or operated one, with TLS and backups.
3. **Create the namespace:**

   ```bash
   kubectl apply -f deploy/kubernetes/namespace.generated.yaml
   ```

4. **Create the secrets** listed at the top of `values.yaml`. For a single API they are `api-secrets` and `api-migrate-secrets`; only the second holds the database owner's address. With an external secret store, the chart creates them through the External Secrets Operator.
5. **Write your own values file.** Never edit the generated `values.yaml`, which is rewritten:

   ```yaml title="deploy/values/production.yaml"
   global:
     imageRegistry: registry.example.com
   ingress:
     enabled: true
     className: nginx
     host: shop.example.com
     tlsSecretName: shop-tls
   components:
     api:
       databasePeers:
         - ipBlock:
             cidr: 10.20.0.15/32
   ```

6. **Install:**

   ```bash
   helm upgrade --install book-shop deploy/helm/book-shop -n book-shop \
     -f deploy/values/production.yaml --set global.imageTag=1.4.0 --wait
   ```

Migrations run before the new version starts. If one fails, the release fails and the old version keeps running.

## The network is closed by default

Every connection that is not listed is blocked. If a pod cannot reach something, look here first:

| Connection | Value to set |
|---|---|
| Database outside the cluster | `components.<api>.databasePeers` |
| Identity provider on a private address | `networkPolicy.identityProvider.peers` |
| Search engine inside the cluster | `networkPolicy.search.peers` and `ports` |
| Metrics scraping from another namespace | `networkPolicy.monitoringNamespace` |
| Ingress controller in another namespace | `networkPolicy.ingressControllerNamespace` |

## If you lose the cluster

The cluster holds no data of its own if your databases are outside it. Rebuild from Git, the secret store and your values file. You can rehearse that on kind:

```bash
bash deploy/kind/cluster-loss-drill.generated.sh
```

:::note
The chart and both scripts run in StackFoundry's own CI. They were not run again while writing this page.
:::
