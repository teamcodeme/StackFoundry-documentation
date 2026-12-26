---
title: JDL
description: The part of the JHipster Domain Language that StackFoundry accepts.
---

StackFoundry reads JDL files (`.jdl`) with its own grammar. If something is not on this page, you get an error with a code and a hint, never a silent skip.

## Entities and fields

```jdl
/** A product in the catalogue. */
entity Product (store_product) {
  /** Display name */
  name String required minlength(2) maxlength(100)
  price BigDecimal required min(0)
  sku String unique pattern(/^[A-Z0-9-]+$/)
  size Size required
  releasedOn LocalDate
}

enum Size {
  S, M, L, XL (extraLarge)
}
```

- The name in brackets after the entity is an optional table name.
- `/** ... */` comments become descriptions in the API contract. `//` and `/* */` comments are ignored.
- StackFoundry adds an `id` to every entity. Declaring your own is an error.
- A name must start with a letter and use only letters, digits and `_`.

## Types

Type names are case-sensitive: `String`, not `string`.

| JDL type | In the API |
|---|---|
| `String`, `TextBlob` | string |
| `Integer`, `Long`, `Float`, `Double` | number |
| `BigDecimal` | string, so that no precision is lost |
| `Boolean` | boolean |
| `LocalDate`, `LocalTime` | string: date, time |
| `Instant`, `ZonedDateTime` | string: date and time |
| `Duration`, `UUID` | string |
| `Blob`, `AnyBlob`, `ImageBlob` | base64 string |
| `Json` | object or array |
| an enum name | one of its values |

`LocalTime` and `Json` are StackFoundry additions that JHipster does not have. An entity name is not a type; use a relationship.

## Validations

| Validation | Use on |
|---|---|
| `required` | any field |
| `unique` | any field except blobs |
| `minlength(n)`, `maxlength(n)` | `String`, `TextBlob` |
| `min(n)`, `max(n)` | numbers |
| `minbytes(n)`, `maxbytes(n)` | blobs and `TextBlob` |
| `pattern(/regex/)` | `String` |

A `String` without `maxlength` holds up to 255 characters.

:::caution
If no simple sample value fits a `pattern` on a required field, StackFoundry skips the generated create and update tests for that entity, and `npm run lint` reports unused imports in its generated test file. For a plain length rule, use `minlength` and `maxlength` instead.
:::

## Relationships

```jdl
relationship OneToMany {
  Customer{orders} to ProductOrder{customer(email) required}
}

relationship ManyToOne {
  ProductOrder{product(name) required} to Product
}

relationship ManyToMany {
  Product{tags(label)} to Tag{products}
}
```

The kinds are `OneToOne`, `OneToMany`, `ManyToOne` and `ManyToMany`. In `ProductOrder{product(name) required}`:

- `product` is the name of the reference on `ProductOrder`
- `name` is the field shown for it, for example in lists
- `required` means an order must have a product

If you leave out the first name, it becomes the other entity's name in lower camel case. If you leave out the second, the relationship can only be followed one way. In the API you send a reference as `productId` and get back `product`, with its id and the shown field. A many-to-many is sent as `tagIds`.

## Options

An option can be written as a statement or as an annotation:

```jdl
paginate Customer, ProductOrder with pagination
filter Product
readOnly Country

@paginate(infinite-scroll)
entity Tag {
  label String required
}
```

| Option | Values | Effect |
|---|---|---|
| `paginate` | `pagination`, `infinite-scroll` | recorded only; generated lists always use pages |
| `filter` | | recorded only; generated lists always have filters |
| `readOnly` | | the API offers reads only |
| `search` | `elasticsearch` | full-text [search](/guides/search/) |
| `microservice` | a service name | the [service](/guides/microservices/) that owns it |
| `skipClient`, `skipServer`, `dto`, `service` | as in JHipster | recorded in the model; you are warned if the stack ignores one |

Targets can be a list, `*` or `all`, followed by `except` and a list. StackFoundry also accepts the [GDL annotations](/schema/gdl/#entity-annotations), such as `@Audited`, in JDL.

## Applications

`application { }` and `deployment { }` blocks split entities over several services. See [Microservices](/guides/microservices/).

## Not accepted

- JDL constants such as `MAX = 10`
- `with builtInEntity` and `with jpaDerivedIdentifier`; declare a `User` entity if you need one
- annotations on relationships
- `reactive` applications, `openshift` and `docker-swarm` deployments
- default values; use [GDL](/schema/gdl/) for those

`noFluentMethod`, `angularSuffix`, `clientRootFolder` and `changelogDate` are accepted and ignored with a warning.
