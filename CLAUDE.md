# Matinfo Tech website

Static site for https://matinfo.tech, deployed to GitHub Pages from `matinfo-tech/matinfo-tech.github.io`.

## Stack

- Astro 7, static output, TypeScript strict. `trailingSlash: 'always'`, base `/`.
- Plain CSS with custom properties: `src/styles/tokens.css` (tokens, fonts) and `src/styles/base.css`. Component styles are scoped in each `.astro` file. No Tailwind.
- No UI framework. The only interactive part is the theme button in `Header.astro`, a small script. Add Vue only if a real interactive component needs it.
- Cards show no install command: visitors follow the repository, docs and channel links. The `install` field stays in the content entries as data.
- Content collections in `src/content.config.ts`: `families` (`src/content/families.yaml`) and `projects` (one YAML file per tool in `src/content/projects/`).
- Star counts come from the GitHub API at build time (`src/lib/github.ts`). Never write a count in the content or the code.

## Commands

- `npm run dev`, `npm run build` (runs `astro check` first), `npm run preview`
- `npm run verify`: screenshots, axe, links, third-party requests, against `dist/`
- `npm run lighthouse`: every page must score 95 or more
- `npm run icons`, `npm run og`: regenerate the files in `public/`
- `npm run contours`: regenerate `src/assets/contours.svg`

Run `build`, `verify` and `lighthouse` after a visual or content change.

## Rules

- No tracking, no cookies, no external fonts, scripts, images or CDNs. Everything is served from the site.
- Site pages live at `/`, `/about/` and under `/products/`. Do not add a root path that could be the name of an organization repository: those are served at `matinfo.tech/<repository>/`.
- List only public repositories of the organization. The build fails on a private, archived or wrongly licensed one.
- No version numbers on the site.
- Chromium keeps its sandbox in the scripts (`chromiumSandbox: true`). Do not add `--no-sandbox`.

## Design (direction "Alpine")

Taken from the organization banner and logo in the `.github` repository (`profile/assets/`).

Palette:

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#F6F6F7` | `#06131B` |
| `--surface` | `#FFFFFF` | `#0A1D27` |
| `--text` | `#06131B` | `#F6F6F7` |
| `--muted` | `#4A6472` | `#9FB8C4` |
| `--line` | `#D5DDE2` | `#1A3748` |
| `--line-strong` (borders of controls) | `#6B8593` | `#4F7D96` |
| `--accent` (links, text) | `#007A45` | `#05C36C` |

- The masthead, the contribute panel and the example code blocks stay navy in both themes: `--navy #06131B`, `--navy-teal #0C272B`, text `#F6F6F7`, muted `#9FB8C4`.
- Green button: `--green #05C36C` with navy text, `--mint #00E59C` on hover. Never white text on green.
- The bright greens (`#05C36C`, `#00E59C`) fail contrast on light backgrounds: use `--accent` for text.
- One accent colour. The Swiss red (`#ED0F10`) appears only in the small cross of the home hero.

Fonts (variable, latin subset, from `@fontsource-variable/*`):

- Montserrat 700: headings and the wordmark (matches the banner).
- Figtree: text.
- JetBrains Mono: commands and code.

Shapes: cards 16 px radius, panels 20 px, pills and buttons fully rounded. The contour lines in the masthead are `src/assets/contours.svg`: true vector curves written by `scripts/make-contours.mjs` (`npm run contours`). Do not draw them with an SVG filter: filters work on pixels and the lines come out jagged.

Themes: follows the system by default. The theme button stores `mt-theme` in `localStorage`; a small inline script in the `<head>` applies it before paint.

## Tone

- English only. Plain, technical, direct. Sentence case.
- Say what a tool does and who it is for. No marketing language, no superlatives, no invented features, numbers or testimonials.
- The READMEs of the repositories and the organization profile are the source of truth. State limits as the README does (beta, not in a store yet, best-effort detection).
- No emoji as icons, no stock illustrations, no fake dashboards.
