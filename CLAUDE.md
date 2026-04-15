# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Korean-language VitePress documentation site analyzing **Hermes Agent** (by Nous Research). This is a research report / consultant-grade analysis — not the Hermes Agent source code itself. The site uses a custom "Soft Claude Dark" editorial theme.

## Commands

```bash
# Dev server (hot-reload)
npm run docs:dev

# Production build
npm run docs:build

# Preview production build
npm run docs:preview
```

## Architecture

- **VitePress** static-site generator with Vue 3
- All content lives under `docs/` as Markdown files
- `docs/.vitepress/config.mts` — site config, nav, sidebar definitions, SEO meta
- `docs/.vitepress/theme/` — custom theme extending VitePress default
  - `custom.css` — extensive dark-theme styling (Claude dark palette, editorial typography)
  - `index.ts` — theme entry, imports custom CSS
- `docs/public/` — static assets (SVG logo, images)

### Content Sections

| Path | Topic |
|------|-------|
| `docs/guide/` | Installation, CLI usage, configuration, model selection |
| `docs/features/` | Core features: learning loop, skills, memory, tools, gateway, cron, API server, plugins, profiles |
| `docs/reusability/` | Prompt management, skill authoring, cookbook, examples, slash commands, patterns |
| `docs/advanced/` | Architecture, ACP, MCP, execution backends, security, subagents |
| `docs/integration/` | Web UI integration patterns |
| `docs/analysis/` | Market position, popularity, conclusions |
| `docs/benchmark/` | 21 benchmark categories (50 dev + 114 office scenarios) |
| `docs/reference/` | CLI reference, config/env vars, internals |

## Key Details

- Language: all documentation is in **Korean** (`lang: 'ko-KR'`)
- Markdown config uses `v-pre` on inline code to prevent Vue template interpolation (e.g., `{{var}}` renders safely)
- Sidebar is defined **per URL prefix** in config — when adding pages, update the matching sidebar section
- Code blocks use `github-light` / `one-dark-pro` themes for light/dark mode
