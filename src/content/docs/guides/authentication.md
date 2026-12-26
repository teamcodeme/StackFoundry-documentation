---
title: Authentication
description: Choose who issues tokens and connect Keycloak or another provider.
---

Every request needs an access token unless the schema opens the action or the endpoint is a health check. You choose one mode:

| `auth.mode` | Tokens come from | Choose it when |
|---|---|---|
| `jwt` | the project's own sign-in in fullstack mode; your own service in API mode | you want no extra server, or already issue tokens |
| `keycloak` | a Keycloak realm | you want accounts, groups and single sign-on managed for you |
| `oidc` | any OpenID Connect provider | your organisation already has one |

`local` (server-side sessions) is planned. Several services behind a [gateway](/guides/microservices/) need `keycloak` or `oidc`.

## jwt in an API project

The API verifies tokens but does not issue them. Set exactly one of:

- `JWT_SECRET`: at least 32 bytes, for tokens signed with HS256
- `JWT_JWKS_URL`: an https address with public keys, for tokens signed with a private key

A token needs these claims:

```json
{ "sub": "user-id", "roles": ["ROLE_USER"], "iss": "book-shop", "aud": "book-shop-api", "exp": 1798243200 }
```

`iss` and `aud` must match `JWT_ISSUER` and `JWT_AUDIENCE`.

## jwt in a fullstack project

The API has its own sign-in at `/api/auth/login`, `/api/auth/refresh` and `/api/auth/logout`. There is no default account and no sign-up page. Create users from a trusted shell, with the environment loaded:

```bash
STACKFOUNDRY_USER_PASSWORD='a long passphrase' npm run user:create -w apps/api -- alice ROLE_ADMIN
```

`user:password`, `user:disable` and `user:enable` work the same way. Changing a password or disabling a user ends that user's sessions.

Access tokens last 10 minutes and stay in browser memory. The refresh token is an `HttpOnly`, `Secure`, `SameSite=Strict` cookie that changes on every use. A session ends after 12 hours. `AUTH_ACCESS_TOKEN_SECONDS` and `AUTH_SESSION_HOURS` change those times.

## keycloak

1. Create a realm and a client for the API.
2. Make sure access tokens carry the API in their audience (`aud`), for example with an audience mapper.
3. Create the roles `ROLE_USER` and `ROLE_ADMIN` in the realm or on the client, and give them to users.
4. Set the environment:

```bash
OIDC_ISSUER_URL=https://id.example.com/realms/book-shop
OIDC_AUDIENCE=book-shop-api
KEYCLOAK_CLIENT_ID=book-shop-api
```

Roles are read from the realm roles and from the roles of `KEYCLOAK_CLIENT_ID`. In fullstack mode the web app sends people to Keycloak's login page.

## oidc

Set `OIDC_ISSUER_URL`, `OIDC_AUDIENCE` and `OIDC_JWKS_URL`.

The last one is the `jwks_uri` in your provider's `/.well-known/openid-configuration`. Without it, the API looks for keys at `<issuer>/.well-known/jwks.json`, which many providers do not use.

Roles come from the `roles` and `groups` claims, so configure your provider to put `ROLE_USER` or `ROLE_ADMIN` in one of them.

## Check who you are

In fullstack mode, `GET /api/account` returns the caller's subject, roles and permissions. It is the quickest way to find out why a request is refused. In any project, an administrator can [simulate a policy](/guides/access-policies/#check-a-policy) instead.
