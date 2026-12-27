---
title: Cache
description: Faster reads with Redis or Valkey.
---

```yaml
integrations:
  cache: valkey   # or redis
```

Lists and single records are then cached for 60 seconds. A write through the API makes the old entries unreachable at once, so callers do not see stale data after an update.

Set `CACHE_URL`, and `CACHE_ENCRYPTION_KEY` with the output of `openssl rand -base64 32`. Cached values are encrypted. Without `CACHE_URL` the API works, only without a cache.

## Rate limits across replicas

With a cache, all replicas of the API count a client's requests together, sign-in attempts included. Without one, each replica counts by itself, so the real limit grows with the number of replicas. If the cache does not answer, each replica counts by itself until it is back.

## Good to know

- Entries are separated by tenant and by the caller's roles. One person never gets a response made for another with different rights.
- If the cache is down, reads go to the database.
- Changes made directly in SQL, and restores, bypass the API. Entries can then be out of date for up to `CACHE_TTL_SECONDS`. The restore runbooks tell you how to clear them.
- The cache is not backed up, and does not need to be.
