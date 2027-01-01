---
title: MongoDB documents
description: Store nested data as documents next to your PostgreSQL tables.
---

NestJS and [Go](/guides/go-backend/) services have documents, with the same collections and routes, so a project keeps its documents when it changes the language.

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

Reads can show the referenced record in full with `?include=clinic` (the name without `Id`), on one record and on lists. The caller needs read permission on the referenced entity, or the request gets 403; unknown or repeated names get 400.

## Embedded entities

An `@Embed` entity has no collection or API of its own. It is a named shape that documents hold:

```gdl
@Embed
entity Prescription {
    string(120) drug required
    int         doses min(1)
}

relationship OneToMany {
    Visit{prescriptions} to Prescription
}
relationship OneToOne {
    Patient{emergencyContact} to Contact
}
```

`OneToOne` or `ManyToOne` gives one nested object, `OneToMany` a list of them (at most 1000). The entries are checked like the rest of the document. Only document entities can embed, and an embedded entity can't have relationships or entity features of its own. JDL `@embedded` works the same way.

## Limits

These are refused when you generate:

- `mode: fullstack`, several services, and tenancy other than `single` or `shared`
- read receipts on a document
- relationships other than `ManyToOne` from a document

[Aggregates](/project/rest-api/#aggregates), `?include=`, [bulk changes](/project/rest-api/#bulk-changes) (without a multi-document transaction: a failed bulk create removes what it wrote before it answers), defaults, field policies, drafts, `@Version`, soft delete, change events, search, GraphQL and gRPC work on documents, and so does deployment on Kubernetes.

## Backups

Two stores need two backups. `disaster-recovery/mongodb/` has scripts for MongoDB, and the runbook explains how to restore both and check the ids between them.
