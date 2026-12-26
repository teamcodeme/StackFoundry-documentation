---
title: Ionic apps
description: Use the generated Angular SDK from an Ionic (Capacitor) app, with OIDC sign-in and the app origins allowed by CORS.
---

StackFoundry can generate an Angular SDK that Ionic apps use to call the API. Turn it on in the config:

```yaml
auth:
  mode: keycloak   # or oidc
mobile:
  framework: ionic
```

This generates the package `packages/sdk-angular/` (`@<project>/sdk-angular`) next to the contracts. It also lets the API accept requests from the app.

## What you get

- `provideStackFoundry(options)` registers the typed SDK from `packages/contracts`.
- `injectSdk()` gives the SDK with Promise results.
- `injectApi()` gives the same calls as Observables. They are cold: nothing is sent until you subscribe, and each subscription sends its own request.

The package has no HTTP code of its own. Every request goes through the contracts `ApiClient`, so paths, ids, paging and errors work the same as in the web apps.

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideStackFoundry, injectApi } from '@book-shop/sdk-angular';

bootstrapApplication(App, {
  providers: [
    provideStackFoundry({
      baseUrl: 'https://api.example.com',
      accessToken: () => auth.accessToken(),      // from your OIDC library
      refresh: () => auth.refresh(),              // resolve true after a new token
      onUnauthorized: () => auth.signIn(),
    }),
  ],
});

// in a component
const products$ = injectApi().products.list({ size: 20 });
```

## Rules

- `baseUrl` is required. The app runs at `capacitor://localhost` or `https://localhost`, so "same origin" would mean the phone itself.
- `baseUrl` must be an https origin with no path, user info, query or fragment. `http://` is accepted only with `allowHttpForDevelopment: true`, for a dev server on your network. Never set it in a release build.
- Sign-in must be `keycloak` or `oidc`. The app signs in with PKCE in the system browser and keeps tokens in native secure storage. The built-in `jwt` sign-in is refused, because its refresh cookie never reaches an app webview.
- The SDK only sends the access token to `baseUrl`'s `/api` paths.

## CORS

`capacitor://localhost` (iOS) and `https://localhost` (Android) are added to the API's default CORS origins. At start-up the API accepts `capacitor://localhost` as its only non-http origin. CORS never sends cookies (`credentials: false`).

These origins are part of the security settings. If you turn `mobile` on in an existing project, the plan shows them in the security diff, and you need to approve them.

## Checks

The root `npm run build` typechecks `packages/sdk-angular` against the contracts, so the generated CI catches any contract change that breaks the SDK.

## Not supported yet

- Gateway topologies, because CORS is set at the gateway there.
- Generated Ionic screens. The SDK is the client; the generated Angular web app stays the reference UI.
