---
title: MongoDB documents
description: Store nested data as documents next to your PostgreSQL tables.
---

Use a document entity for data with nested parts that belong together. PostgreSQL stays: it holds your other entities, users and the audit log.

```yaml title="config/stackfoundry.config.yaml"
persistence:
  document: mongodb
```

```jdl title="gdl/records.gdl"
@Document @Audited @SoftDelete
entity Patient {
    string(120) name required
    string(40)  mrn required unique
    date        birthDate
    @Version long revision
    clinicalData {
        vitals {
            int bpm min(20) max(250)
            float temp
        }
        allergies [String]
    }
}
```

The API looks the same as for other entities: the same paths, paging, permissions and errors.

## Differences

- Filters and sorting work on top-level fields only.
- `PATCH` replaces a nested object as a whole. Send all of `clinicalData`, not one value in it.
- Send `null` to remove an optional field.
- The collection has a strict schema, so MongoDB itself refuses unknown properties.
- The API does not start without MongoDB.

## References

A document can point to another entity, one way:

```jdl
relationship ManyToOne {
    Patient{clinic} to Clinic
}
```

The document stores `clinicId`. The API checks on every write that the clinic exists and that the caller may read it. Deleting the clinic later does not change the patient.

## Limits

These are refused when you generate:

- `mode: fullstack`, several services, and tenancy other than `single` or `shared`
- read receipts on a document
- relationships other than `ManyToOne` from a document
- `?include=` (relational entities only for now)

[Aggregates](/project/rest-api/#aggregates), [bulk changes](/project/rest-api/#bulk-changes) (without a multi-document transaction: a failed bulk create removes what it wrote before it answers), defaults, field policies, drafts, `@Version`, soft delete, change events, search, GraphQL and gRPC work on documents, and so does deployment on Kubernetes.

## Backups

Two stores need two backups. `disaster-recovery/mongodb/` has scripts for MongoDB, and the runbook explains how to restore both and check the ids between them.
