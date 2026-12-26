---
title: GDL
description: The part of the go-duck language that StackFoundry accepts.
---

GDL files (`.gdl`) use the go-duck language. Compared with [JDL](/schema/jdl/), GDL adds default values, lists, nested documents and annotations for behaviour such as auditing and soft delete.

```jdl title="knowledge-base.gdl"
/** Public announcements: anyone may read them. */
entity Announcement {
    string(200) title required
    text        body
    boolean     pinned default=false
    @Version int revision
}

@Audited @SoftDelete @Draftable
entity Article {
    string(120) slug required unique
    string(200) title required
    text        body
}

open Announcement(read)
```

## Fields

GDL puts the type first: `string(120) slug`. It also accepts the name first, `slug String`. When both words could be a type, the first one is taken as the type, so avoid field names such as `date`, `time` and `text`.

| GDL type, in any case | Meaning |
|---|---|
| `string`, `string(n)` | text up to `n` characters |
| `text` | long text |
| `int`, `integer`, `int(32)` | integer |
| `long`, `int(64)` | long integer |
| `float`, `double`, `bigdecimal` | numbers |
| `bool`, `boolean` | true or false |
| `date`, `time`, `datetime`, `instant`, `zoneddatetime`, `duration` | dates and times |
| `uuid`, `json`, `jsonb`, `blob`, `anyblob`, `imageblob` | as in JDL |
| `[T]`, `List(T)`, `List<T>` | a list |
| `name { ... }` | a nested object, only in `@Document` entities |

## Modifiers

`required`, `unique` and `default=value` come after the field. Quote text defaults: `default="DRAFT"`. Enum defaults are written without quotes. There are no defaults for dates, UUIDs, JSON or blobs.

The JDL validations (`minlength`, `max` and so on) also work, with patterns in quotes: `pattern("^[A-Z]+$")`.

## Entity annotations

| Annotation | Effect |
|---|---|
| `@Audited` | who created and changed a record, and its history |
| `@SoftDelete` | deleting hides a record; it can be restored |
| `@Draftable` | drafts that are published into the original |
| `@TrackViews` | read receipts |
| `@ArchiveStatus` | an `archived` flag |
| `@ActiveStatus`, `@IsActive` | an `isActive` flag |
| `@Searchable` | full-text search |
| `@Document` | stored in MongoDB |
| `@Delete` | plans the removal of the entity, with approval |
| `@tenancy(tenant)`, `@tenancy(global)` | who the data belongs to, in multi-tenant projects |
| `@Version`, on a field | optimistic locking; integer or long only |

`@Embed` works on entities held by [document entities](/guides/mongodb/#embedded-entities). `@Federated` gives platform administrators [read access across tenants](/guides/multi-tenancy/#read-across-tenants-federated-reads). What the others do is explained in [Entity features](/guides/entity-features/).

## Directives

```jdl
open Announcement(read)
softDelete Article, Comment
archived *
```

`open` makes actions public, with no sign-in. The actions are `read`, `create`, `update` and `delete`. `open Car` on its own opens **all four**, including delete, so name the actions you mean.

## Relationships

The syntax is the same as in JDL, with one difference: if you leave out a name, GDL creates one for both sides. Name both sides when you want the same result from either language.

## Stricter than go-duck

| You write | go-duck | StackFoundry |
|---|---|---|
| an unknown annotation | ignored | error `NK4002` |
| `open Company(list)` | `list` ignored | error `NK3013` |
| `relationship A(b) -> B(a)` | ignored | syntax error |
| `string a default=DRAFT` | accepted | error `NK3008`; quote it |
| `int(16)` | size ignored | error `NK3007` |
