---
title: Postman collection
description: Try and test your generated API with Postman, Newman, Insomnia or Bruno.
---

Every project contains a Postman collection. You do not have to turn anything on.

| File in `packages/contracts/postman/` | Contents |
|---|---|
| `collection.generated.json` | a folder per entity and feature, with a request for every operation of the API contract |
| `environment.generated.json` | the address of the API, empty places for tokens, and the ids that requests fill in |

StackFoundry makes both files from the OpenAPI contract, so they always match your API. The format is Postman collection v2.1. Newman runs in the repository's own CI; Insomnia and Bruno import the same format.

## Use it

1. Start the API. The environment expects it at `http://localhost:3000`.
2. In Postman choose **Import** and select both files.
3. Select the environment, and put a token into `accessToken`. In multi-tenant projects also fill in `tenantId`. How to get a token is in [Authentication](/guides/authentication/).
4. Send requests, or run the whole collection.

The requests carry valid example bodies. A create request keeps the id of its record, so the requests after it work without copying ids by hand. In a complete run, records are created before the ones that refer to them, and deleted at the end.

Each request also checks the answer: the status has to be one that the contract names. A 500 always fails.

:::caution
A run creates, changes and deletes records. Use a test database.
:::

## In your own CI

```sh
npx newman run packages/contracts/postman/collection.generated.json \
  --environment packages/contracts/postman/environment.generated.json \
  --env-var accessToken="$TOKEN"
```

## Good to know

- Both files are written again each time you generate. Keep your own requests in a separate collection.
- Never save a real token in the environment file that is in the repository.
- Streams of live events are in the contract but not in the collection, because they never end.
- The checks look at the status of an answer, not yet at the shape of its body.
