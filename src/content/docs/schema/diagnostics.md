---
title: Error codes
description: Every NK code, what it means and what to do.
---

Errors look like this:

```text
jdl/shop.jdl:2:9 error NK3005: Unknown type 'string'. (hint: JDL types are case-sensitive; did you mean 'String'?)
```

You get the file, line and column, a stable code, and a hint when there is a likely fix. The exact wording can change; the codes do not. With `--format json` you get the same information as data.

## Reading the files (NK1, NK2)

| Code | Meaning |
|---|---|
| `NK1001` | The language you asked for is not supported |
| `NK1002` | The file extension is not `.jdl` or `.gdl` |
| `NK1003` | A source file is missing, empty or listed twice |
| `NK1004` | The input is too large or nested too deeply |
| `NK2001` | Unrecognised characters |
| `NK2002` | Syntax error |

## The model (NK3)

| Code | Meaning |
|---|---|
| `NK3001`, `NK3002` | Two entities, or two enums, share a name |
| `NK3003` | An entity and an enum share a name |
| `NK3004` | A field or relationship name is used twice on an entity |
| `NK3005` | Unknown type, or it is unclear which word is the type |
| `NK3006` | A validation or annotation does not fit the field's type |
| `NK3007` | A validation has an invalid or contradictory value |
| `NK3008` | A default value does not fit the type |
| `NK3009` | Unknown entity |
| `NK3010` | An enum value appears twice |
| `NK3011` | Invalid or reserved name, including a declared `id` |
| `NK3012` | Settings that conflict, such as nested objects outside a `@Document` |
| `NK3013` | Invalid argument for an annotation, option or directive |
| `NK3014` | An entity is used as a field type; use a relationship |
| `NK3015` | Nested objects go deeper than 8 levels |
| `NK3016` | The display field of a relationship does not exist |
| `NK3017` | Unknown application |
| `NK3018` | Invalid application or deployment setting, or an entity no service owns |
| `NK3019` | A relationship across services that is not allowed |

## Options (NK4)

| Code | Meaning |
|---|---|
| `NK4001` | Recognised, but not supported in this version |
| `NK4002` | Unknown annotation, option, directive or validation |
| `NK4101` | Accepted and ignored (warning) |

## The config (NK5)

| Code | Meaning |
|---|---|
| `NK5001` | The YAML or JSON cannot be read; aliases and duplicate keys are refused |
| `NK5002` | Invalid value, unknown key, or a setting that would weaken security or recovery |
| `NK5003` | A schema or config path was not found |
| `NK5101` | The chosen generator does not support something you need |
| `NK5102` | Unknown provider version |
| `NK5103` | The schema uses something the config does not switch on |
| `NK5104` | The setting has no effect on this stack (warning) |

`NK5103` is common and easy to fix. `@Searchable`, for example, needs `integrations.search` in the config.

## Conversion (NK6)

| Code | Meaning |
|---|---|
| `NK6001` | Converting would lose information |
| `NK6002` | The output uses a StackFoundry addition (warning) |
