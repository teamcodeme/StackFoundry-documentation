---
title: TypeScript client
description: Call the API with types generated from your schema.
---

Every project contains a typed client in `packages/contracts/`, including API-only ones. The React and Next.js apps use it, and you can use it in any TypeScript code inside the project's workspace.

```ts
import { ApiClient, ApiError, createSdk } from '@book-shop/contracts';

const sdk = createSdk(new ApiClient({
  baseUrl: 'https://api.example.com',
  accessToken: () => token,
}));

const page = await sdk.books.list({
  page: 0,
  size: 20,
  sort: 'title,asc',
  filters: { 'price.lt': '20' },
});

try {
  await sdk.books.get(id);
} catch (error) {
  if (error instanceof ApiError && error.status === 404) {
    // not found
  }
}
```

The package name is `@<project name>/contracts`. Fields, sort keys and filters are typed, so a typing mistake fails at compile time.

| Option | Purpose |
|---|---|
| `baseUrl` | where the API is; empty means the page's own address |
| `accessToken` | returns the current token, or `null` |
| `refresh` | gets a new token after a 401; return `true` to retry once |
| `onUnauthorized` | called when the retry also fails |
| `headers` | extra headers, such as `X-Tenant-ID` |

The package is private and exports TypeScript source. To use it outside the workspace, build and publish it yourself, or generate a client in another language from the OpenAPI file.
