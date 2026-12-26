---
title: Search
description: Full-text search with Elasticsearch that respects your access rules.
---

Switch it on in the config, and mark the entities:

```yaml
integrations:
  search: elasticsearch
```

```jdl
@Searchable
entity Article {
    string(200) title required
    text        body
}
```

In JDL you can also write `search Article with elasticsearch`. Tenancy must be `single` or `shared`.

```text
GET /api/articles/search?q=recovery&page=0&size=20
```

The answer looks like a list. `q` can be up to 200 characters, a page holds up to 50 records, and only the first 1000 results can be reached.

## What to expect

- **It follows a moment later.** A change is searchable after about a second.
- **It never shows more than a list would.** The engine returns ids, and the API reads the records under the caller's own rules.
- **Fields with a read policy are not searchable**, because a search could reveal them.
- **Writes do not depend on it.** If Elasticsearch is down, changes wait and search answers 503.

## Connect

Set `SEARCH_URL`, and preferably `SEARCH_API_KEY` for a role limited to the project's indexes. Production requires https and credentials. All settings are in [Environment variables](/reference/environment/#search).

## Rebuild the index

The index is a copy, so you can always rebuild it from the database:

```bash
DATABASE_URL="$OWNER_DATABASE_URL" CONFIRM_REINDEX=yes \
  bash disaster-recovery/search/reindex.generated.sh
```

Add entity names to rebuild only those.
