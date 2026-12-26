---
title: Installation
description: Build the StackFoundry CLI from source and check that it runs.
---

There is no npm package yet, so you build the CLI from the repository. This takes a few minutes.

## Requirements

| Tool | Version | Needed for |
|---|---|---|
| Node.js | 22.14 or later, or 24 | the CLI and generated projects |
| Git | any recent version | getting the source |
| Docker with Compose | v2 | the local database and other services |
| PostgreSQL client tools, `age`, AWS CLI | PostgreSQL 17, to match the generated server | backup and recovery scripts, when you use them |

## Build the CLI

```bash
git clone --branch development https://github.com/teamcodeme/StackFoundry.git
cd StackFoundry
npm ci
npm run build
```

The command is a file inside the checkout:

```bash
node packages/core/cli/bin/stackfoundry.mjs --version
```

## Make it easy to call

The rest of this documentation writes `stackfoundry`. Add an alias to your shell profile, with the path of your checkout:

```bash
alias stackfoundry='node /path/to/StackFoundry/packages/core/cli/bin/stackfoundry.mjs'
```

:::caution
A generated `README.md` suggests `npx stackfoundry generate`. That will not work until a package is published. Use the alias.
:::

## Update

```bash
cd /path/to/StackFoundry
git pull
npm ci
npm run build
```

After an update, run `stackfoundry plan` in your project first. A newer generator can change generated files even when your schema has not changed.

Next: [build your first API](/start/quick-start/).
