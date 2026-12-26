---
title: JDL or GDL?
description: Compare the two languages, mix them, and convert between them.
---

Both produce the same model, so this is mostly a matter of what you already have.

| You need | JDL | GDL |
|---|---|---|
| Reuse a JHipster schema | yes | |
| Reuse a go-duck schema | | yes |
| Default values | | yes |
| Lists and nested documents | | yes |
| Public actions (`open`) | as `@open(read)` | yes |
| Custom table names | yes | |
| Several services (`application` blocks) | yes | |
| Audit, soft delete, drafts and similar | yes, as an extension | yes |

## Use both

Put `.jdl` and `.gdl` files side by side. They are compiled together and may refer to each other's entities and enums:

```yaml title="config/stackfoundry.config.yaml"
schema:
  - ../jdl
  - ../gdl
```

This is a practical way to get JDL's table names and GDL's defaults in one project.

## Convert

```bash
stackfoundry convert jdl/shop.jdl --to gdl --out gdl/shop.gdl
```

If the other language cannot express something, conversion stops with `NK6001` and writes nothing. The [quick start](/start/quick-start/) schema is an example: its relationship can be followed only one way, and GDL relationships always go both ways. You can name the other side first, or pass `--allow-loss` to leave out what does not fit.

Warnings with code `NK6002` mark output that uses a StackFoundry addition, which JHipster or go-duck itself would not read.
