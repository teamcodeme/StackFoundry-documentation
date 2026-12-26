---
title: Command line
description: Every command and option of the stackfoundry CLI.
---

```text
stackfoundry validate [schema...]
stackfoundry inspect  [schema...] [--canonical]
stackfoundry convert  <schema...> --to jdl|gdl [--out file] [--allow-loss]
stackfoundry generate [schema...]
stackfoundry plan     [schema...] [--save plan.json]
stackfoundry apply    [schema...] [--plan plan.json]
stackfoundry --help | --version
```

## Which files it reads

Without arguments, the CLI looks for `stackfoundry.config.yaml`, `.yml` or `.json` in the current folder and in `config/`, and uses the `schema` list in it.

You can also name `.jdl` and `.gdl` files or folders. Folders are searched with their subfolders.

The project root is the folder above `config/`, or the config's own folder if it is somewhere else.

## Commands

**init** starts a project in a new or empty folder. It writes `config/stackfoundry.config.yaml` with the high-security defaults and a standard recovery tier, and `schema/model.jdl` with one sample entity, so `plan` and `apply` work right away. Options: `--name` (kebab-case, the folder name by default), `--frontend angular|react|nextjs` (API only without it), `--auth jwt|keycloak|oidc` and `--tenancy single|shared|schema|database`. It never overwrites: a folder that already has a config, or other files, is refused with exit code 1.

```bash
stackfoundry init book-shop --frontend react
```

**validate** checks the schema, and with a config also whether the chosen stack supports it.

**inspect** prints the [model](/schema/ir/) and the capabilities. JSON is the default; `--format human` is easier to read. `--canonical` leaves out file positions.

**convert** writes the schema in the other language. See [Convert](/schema/choosing/#convert).

**plan** shows what `generate` would do, and writes nothing except the file you name with `--save`.

**generate** plans and writes. It stops before writing if there is a conflict or a missing approval.

**apply** does the same as `generate`, or applies a plan you saved earlier.

**reset** puts the files or folders you name back exactly as the generator writes them now. Generated and shared files lose your edits, merge zones included, and your own files go back to their first version. Your versions are saved under `.stackfoundry/backups/<n>/` first. The rest of the project regenerates as usual, so an edit elsewhere still stops it, and pending migrations or approvals are not skipped. Migrations and `.stackfoundry/` are never reset. `--dry-run` shows the plan without writing.

```bash
stackfoundry reset apps/api/src/bootstrap/bootstrap.generated.ts apps/api/src/product/
```

## Options

| Option | Works with | Meaning |
|---|---|---|
| `--config <file>` | all but `convert` | use this config |
| `--no-config` | `validate`, `inspect` | check the schema only |
| `--format human\|json` | all but `convert` | output format |
| `--out <dir>` | `generate`, `plan`, `apply` | project folder |
| `--dry-run` | `generate` | same as `plan` |
| `--approve <what>` | `generate`, `plan`, `apply` | allow a step: an id, a kind, or `destructive`, `breaking-api`, `access`, `layout-move`; repeatable |
| `--rename <old=new>` | `generate`, `plan`, `apply` | `Old=New` or `Entity.old=new`; repeatable |
| `--force` | `generate`, `plan`, `apply` | overwrite edited generated files, after a backup |
| `--diff` | `generate`, `plan`, `apply` | show conflicting lines |
| `--save <file>` | `plan` | keep the plan |
| `--plan <file>` | `apply` | apply a saved plan; takes `--approve`, but not `--rename` or `--force` |

## Exit codes

| Code | Meaning |
|---|---|
| 0 | success; there may be warnings |
| 1 | the schema or config has errors, or the plan is blocked |
| 2 | wrong use of the command |

`plan` returns 0 when only approvals are missing, so do not use it alone as a gate in CI. Results go to standard output and [diagnostics](/schema/diagnostics/) to standard error.

## In CI

This fails when somebody changed the schema without regenerating:

```bash
stackfoundry validate
stackfoundry generate
git diff --exit-code
test -z "$(git status --porcelain)"
```
