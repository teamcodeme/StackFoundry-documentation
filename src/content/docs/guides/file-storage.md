---
title: File storage
description: Keep binary fields in an S3-compatible bucket, with checked uploads and short-lived download links.
---

By default, `Blob`, `ImageBlob` and `AnyBlob` fields are stored in PostgreSQL and sent as base64. For real files, switch on object storage:

```yaml
integrations:
  storage: s3
```

The files then live in an S3-compatible bucket: AWS S3, SeaweedFS, Ceph, Garage, or Google Cloud Storage through its XML API. The row keeps only `{ key, contentType, size, sha256 }`. `TextBlob` fields stay in the database.

## The API

A record no longer takes its file in the JSON body. Create the record first, then upload:

```sh
curl -X PUT https://api.example.com/api/products/$ID/image \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: image/png" \
  --data-binary @photo.png
```

| Request | What it does |
|---|---|
| `PUT /api/<resource>/{id}/<field>` | Stores the raw body. Needs the update permission. Answers with the record. |
| `GET /api/<resource>/{id}/<field>` | Answers 302 with a presigned link to the file. Needs the read permission. |
| `DELETE /api/<resource>/{id}/<field>` | Removes the file. Answers 204. |
| `GET /api/<resource>/{id}/<field>/url` | Answers `{ "url": "..." }` with the same presigned link, for clients that can't follow a redirect. |

The record shows `"image": { "contentType": "image/png", "size": 1234, "sha256": "..." }` or `null`. The bucket key is never shown.

Uploads are checked before anything is stored:

- empty bodies get 400, and files above the field's `maxbytes` get 413
- `ImageBlob` accepts PNG, JPEG, GIF and WebP only, checked by the bytes, and `Content-Type` must match (415 otherwise). SVG is never accepted as an image, because it can carry script.
- the bucket verifies the SHA-256 the API computed, so a damaged upload is refused

Download links live 60 seconds by default (`STORAGE_URL_TTL_SECONDS`, at most 900). Anything that is not an image downloads as an attachment.

Every upload gets a new random key, under `t/<tenant id>/` with shared tenancy. Replacing a file, removing it, or deleting the record deletes the old object. A soft-deleted record keeps its files, so a restore brings them back.

## Contract and SDK

The OpenAPI contract lists the file routes, with a `StoredFile` schema for the field in responses. The TypeScript SDK gets three methods per file field on the resource's client. For an `image` field:

```ts
await products.putImage(id, file, 'image/png'); // file is a Blob or ArrayBuffer
const { url } = await products.imageUrl(id);     // for an <img src> or a download link
await products.removeImage(id);
```

## Running it

Compose starts SeaweedFS with a private bucket and publishes it on `127.0.0.1:8333` only, so download links work from a browser on the same machine. Set `STORAGE_ACCESS_KEY_ID` and `STORAGE_SECRET_ACCESS_KEY` in `.env`. All settings are in [Environment](/reference/environment/#file-storage).

In production, use a bucket with versioning and Block Public Access, and a key that can only put, get and delete in that bucket. Leave the keys empty to use the platform's role (an IAM role or IRSA). Endpoints must be https.

## If you used SeaweedFS before 31 December 2026

NestJS services stored uploads there without the header that makes a browser save the file, so an uploaded HTML file opened in the browser instead. Generate again to fix it. Files that were uploaded before keep the old behaviour until they are uploaded again.

## Recovery

Restore the database and the bucket to the same point in time, then check that they agree:

```sh
DATABASE_URL=... STORAGE_BUCKET=... node disaster-recovery/storage/check-objects.generated.mjs
```

A Go service has the check in its own program: `apps/api/bin/api files`, with the same settings.

It exits 1 if a row names a file that is missing or has the wrong size. `--orphans` lists objects no row names. The steps are in `disaster-recovery/runbooks/object-storage-recovery.md`.

## Limits

These are refused when you generate, for now:

- `mode: fullstack`
- tenancy `schema` or `database`
- `deployment.kubernetes: true`

