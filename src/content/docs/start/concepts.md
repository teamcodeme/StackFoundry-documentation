---
title: How it fits together
description: The schema, the config, the canonical model and the generators.
---

## From schema to project

1. **Parse.** JDL and GDL each have their own grammar. A project can use either, or both together.
2. **Normalise.** Both become the same internal model, the [canonical IR](/schema/ir/). Generators never see which language you wrote.
3. **Check.** The config says which stack you want. StackFoundry compares what your schema needs with what that stack's generator supports, and stops with a clear error if something is missing.
4. **Plan.** It compares the new model with the last generated state and works out file changes, a migration, API changes and security changes.
5. **Write.** If nothing blocks the plan, the files are written and the new state is saved.

## Schema and config have different jobs

| Question | Where the answer goes |
|---|---|
| What is a book, and what does it relate to? | schema (`.jdl`, `.gdl`) |
| Which database, frontend, sign-in and integrations? | `stackfoundry.config.yaml` |
| Who may change a price? | config, under `security.policies` |
| What are the passwords? | environment variables or a secret store, never either file |

## Who owns a file

Every generated file has an owner, and that decides what regeneration does to it.

| Kind | How to recognise it | On regeneration |
|---|---|---|
| Generated | `.generated.` in the name, or under `tests/generated/` | rewritten |
| Yours | says "This file is yours" at the top | created once, never changed |
| Shared | `package.json`, `README.md`, and files with `stackfoundry-custom-start` zones | merged with your edits |
| Migration | `apps/api/src/database/migrations/` | never changed once written |
| State | `.stackfoundry/` | updated by the CLI; commit it |

If you edit a generated file, the next run stops and tells you, instead of overwriting your work. See [Customise](/project/customise/).

## Capabilities

StackFoundry keeps a registry of what each generator can do. `stackfoundry inspect --format human` prints the capabilities your project needs with their status:

- **supported**: generated and tested
- **planned**: on the roadmap, with the phase
- **unsupported**: this provider cannot do it
- **not-applicable**: the setting has no meaning here; you get a warning

Generation runs only when everything your project needs is supported.
