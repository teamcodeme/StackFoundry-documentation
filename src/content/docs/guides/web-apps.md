---
title: Web apps
description: Add an Angular, React or Next.js app to the API.
---

```yaml title="config/stackfoundry.config.yaml"
mode: fullstack
frontend:
  framework: angular   # or react, nextjs
  provider: native
```

You get sign-in, navigation, and list, detail and edit screens for every entity, in `apps/web/`. The screens follow your validations and [access policies](/guides/access-policies/): someone who may not edit a price does not get a price input.

| Framework | Built with | Served in production by |
|---|---|---|
| `angular` | Angular | nginx |
| `react` | React and Vite | nginx |
| `nextjs` | Next.js App Router | its own Node server |

## Run it in development

Start the API as in the [quick start](/start/quick-start/), create a user, and start the web app:

```bash
STACKFOUNDRY_USER_PASSWORD='a long passphrase' npm run user:create -w apps/api -- alice ROLE_ADMIN
npm run start:web
```

Open `http://localhost:4200`. Calls to `/api` go to the API on port 3000. With Keycloak or OIDC you create users there instead.

In a multi-tenant project a new user sees nothing until they are [a member of a tenant](/guides/multi-tenancy/#create-a-tenant).

## Make it yours

These files are yours: the application shell (`app.ts` or `app.tsx`, or the root `layout.tsx` in Next.js), the main stylesheet, and `custom/<entity>-extensions.ts` for each entity. Route files are shared, so your own routes survive regeneration.

Changes to a generated screen do not survive. To replace one, write your own component and point its route at it.

## Security in the browser

- Access tokens are kept in memory, not in local storage.
- Pages have a strict Content-Security-Policy with a new nonce for every request.
- Browser and API share one address, so you do not need CORS.
- Hiding a button is only a convenience. The API checks every request.
