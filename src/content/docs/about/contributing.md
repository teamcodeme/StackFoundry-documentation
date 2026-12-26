---
title: Contributing
description: Work on this documentation or on StackFoundry itself.
---

## This documentation

The site is built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build). You need Node.js 22.23.4 or later.

```bash
git clone https://github.com/teamcodeme/StackFoundry-documentation.git
cd StackFoundry-documentation
npm ci
npm run dev
```

Pages are Markdown files in `src/content/docs/`. The menu is in `astro.config.mjs`. Before you open a pull request:

```bash
npm run check
npm run build
```

The build fails on a broken internal link.

When you write:

- Document what is on the `development` branch, not what is planned.
- Run a command before you document it. If you could not, say so on the page.
- Say what a reader can do, in plain words, before how it works inside.
- Never include real secrets, tokens or addresses.

After a StackFoundry change, look first at [What works today](/start/status/), [Configuration file](/reference/configuration/), [Environment variables](/reference/environment/) and [Command line](/reference/cli/).

## StackFoundry

The source is at [teamcodeme/StackFoundry](https://github.com/teamcodeme/StackFoundry). Work goes on a branch named `v1.0/<kind>/<topic>`, with a pull request to `development`. Read the repository's contributing guide and the [design decisions](/about/decisions/) for the part you are changing.
