# StackFoundry documentation

The documentation website for [StackFoundry](https://github.com/teamcodeme/StackFoundry), built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

StackFoundry turns a JDL or GDL schema into a complete application. It is a development preview, and these pages describe its `development` branch.

## Run it

You need Node.js 22.23.4 or later.

```bash
npm ci
npm run dev       # http://localhost:4321
```

| Command | Does |
|---|---|
| `npm run check` | type-checks the site |
| `npm run build` | builds to `dist/` and fails on broken internal links |
| `npm run preview` | serves the built site |

## Edit it

| Path | What it is |
|---|---|
| `src/content/docs/` | the pages, one Markdown file each |
| `astro.config.mjs` | the title and the menu |
| `src/styles/theme.css` | colours |
| `src/grammars/jdl.json` | highlighting for JDL and GDL code |

A new page needs a `title` and `description` at the top and a line in the menu. Writing rules are on the [Contributing page](src/content/docs/about/contributing.md).

The site is not published yet. When it has an address, set `site` in `astro.config.mjs`.
