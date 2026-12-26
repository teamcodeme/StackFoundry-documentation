---
title: Entity features
description: Audit history, soft delete, drafts, read receipts, status flags and optimistic locking.
---

Annotations add common behaviour to an entity. They work in GDL and, as an extension, in JDL.

```jdl
@Audited @SoftDelete @Draftable @TrackViews @ArchiveStatus @ActiveStatus
entity Article {
    string(120) slug required unique
    string(200) title required
    text        body
    @Version int revision
}
```

Endpoints below start with the entity's path, such as `/api/articles`.

## @Audited: who changed this?

Adds `createdBy`, `createdDate`, `lastModifiedBy` and `lastModifiedDate`. The API fills them in; callers cannot. `GET /{id}/history` returns up to 100 changes, newest first.

This is separate from the security audit log, which every project has.

## @SoftDelete: undo a delete

`DELETE` hides the record instead of removing it. `POST /{id}/restore` brings it back. A unique value can be used again after its record was deleted; if somebody did, restoring gives 409.

Hidden records stay in the database and in backups. There is no automatic clean-up, which matters if you must erase personal data.

## @Draftable: prepare a change

| Request | Does |
|---|---|
| `POST /{id}/draft` | copies the record into a new draft |
| `PATCH /{draftId}` | edits the draft |
| `POST /{draftId}/publish` | copies the draft into the original and removes the draft |

Lists leave drafts out unless you filter with `isDraft.equals=true` or on `draftOfId`.

## @TrackViews: read receipts

| Request | Does |
|---|---|
| `POST /{id}/assign-receivers` with `{"receivers":["user-id"]}` | says who should read it |
| `GET /{id}/view` | returns the record and marks it as seen by the caller |
| `GET /{id}/receipts` | lists who has seen it |

## @ArchiveStatus and @ActiveStatus

Add an `archived` flag, false at first, and an `isActive` flag, true at first. They are ordinary fields that you can filter on and change. They do not hide anything by themselves.

## @Version: no lost updates

Put it on an integer or long field. A `PATCH` must send the version last read, and a stale one gives 409.

## @Delete: remove an entity

Mark an entity with `@Delete` to plan its removal. The migration that drops its table is destructive, so it needs your approval.

## What access do these need?

Each action uses the permission it resembles: reading history needs `read`, drafts and receipts need `update`, and restoring needs `delete`.
