---
title: The canonical model
description: The JSON that every schema becomes, for tools that build on StackFoundry.
---

You only need this page if you write tools around StackFoundry. The model is called the IR, for intermediate representation, and its version is 1.

```bash
stackfoundry inspect              # { "ir": ..., "capabilities": ... }
stackfoundry inspect --canonical  # without file positions, for comparing
```

## Shape

```text
irVersion: 1
sources[]        file, dialect
enums[]          name, values[{ name, value?, doc? }], doc?
entities[]       name, tableName?, storage, embedded, tenancy, publicActions[],
                 features{}, service?, fields[], doc?
relationships[]  kind, from{ entity, field?, displayField?, required }, to{ ... }
applications[]?  name, type, port?, entities[], config{}
deployments[]?   type, applications[], config{}
```

A field has a `name`, a `type`, `required`, `unique`, `version`, `constraints` and an optional `default`. A type is one of:

```text
{ kind: scalar, scalar }   { kind: enum, enum }
{ kind: list, element }    { kind: object, fields }
```

## Rules you can rely on

- The IR records only what the schema declares. Table names, SQL types and page sizes are chosen later, by the generator.
- A feature that is absent was not declared. It does not mean "off".
- `min`, `max` and numeric defaults are decimal strings.
- Entities and enums are sorted by name; fields keep their order in the file.
- Unknown keys are rejected.
- An incompatible change raises `irVersion`. New optional keys do not.

The definition is the Zod schema in [`packages/core/compiler/src/ir/schema.ts`](https://github.com/teamcodeme/StackFoundry/blob/development/packages/core/compiler/src/ir/schema.ts). The compiler package also exports `validateIR(value)` and `irJsonSchema()`.
