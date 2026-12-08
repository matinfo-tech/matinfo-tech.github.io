# Matinfo Tech website

Static site for https://matinfo.tech, deployed to GitHub Pages from `matinfo-tech/matinfo-tech.github.io`.

## Stack

- Astro 7, static output, TypeScript strict. `trailingSlash: 'always'`, base `/`.
- Plain CSS with custom properties: `src/styles/tokens.css` (tokens, fonts) and `src/styles/base.css`. Component styles are scoped in each `.astro` file. No Tailwind.
- No UI framework. The only interactive part is the theme button in `Header.astro`, a small script. Add Vue only if a real interactive component needs it.
- Tool blocks show no install command: visitors follow the repository, docs and channel links. The `install` field stays in the content entries as data.
- `src/lib/catalog.ts` orders families and tools and gives them their reference numbers (1, 1.1, 1.2). Use it instead of reading the collections in a page.
- Content collections in `src/content.config.ts`: `families` (`src/content/families.yaml`) and `projects` (one YAML file per tool in `src/content/projects/`).
- At build time `src/lib/github.ts` checks every listed repository against the GitHub API (public, not archived, same licence). The site shows no star counts.

## Commands

- `npm run dev`, `npm run build` (runs `astro check` first), `npm run preview`
- `npm run verify`: screenshots, axe, links, third-party requests, against `dist/`
- `npm run lighthouse`: every page must score 95 or more
- `npm run icons`, `npm run og`: regenerate the files in `public/`
- `npm run banner -- <dir>`: render the organization profile banner (`.github` repository, `profile/assets/`) from `scripts/banner.html`

Run `build`, `verify` and `lighthouse` after a visual or content change.

## Rules

- No tracking, no cookies, no external fonts, scripts, images or CDNs. Everything is served from the site.
- Site pages live at `/`, `/about/` and under `/products/`. Do not add a root path that could be the name of an organization repository: those are served at `matinfo.tech/<repository>/`.
- List only public repositories of the organization. The build fails on a private, archived or wrongly licensed one.
- No version numbers on the site.
- Chromium keeps its sandbox in the scripts (`chromiumSandbox: true`). Do not add `--no-sandbox`.

## Design (direction "Drawing sheet")

The site borrows the conventions of a technical drawing: a sheet of paper, ink lines, a title block, reference numbers, dimension lines. Each element must carry information; nothing is there for decoration.

The signature elements:

- **The chamfer.** A 45° cut at the bottom-right corner, taken from the cut ends of the T in the logo. It marks the green button, the family numbers, the reference tag of every tool (solid for the lead tool of a family, outlined for the others) and every framed block: use the `.framed` class from `base.css` for title blocks, files and code figures. The A4 page drawing stays square: it shows a real sheet. Drawn with a `linear-gradient(315deg, transparent …)` background, not `clip-path`, so focus outlines are not clipped. An outlined chamfer is two layered gradients (`border-box` and `padding-box`), since a border cannot follow the cut. No rounded corners anywhere.
- **Title blocks.** Every tool is a title block (`ToolBlock.astro`): reference number, name, form, pitch, then ruled fields (status, licence) and links (source, docs, install from). The studio title block on the home page and the contact block on About use the same pattern.
- **Reference numbers.** Families are 1, 2, 3; tools are 1.1, 1.2 and so on, as in a parts list. The same numbers appear in the register (`Register.astro`), the figures and the title blocks.
- **One figure per family**, drawn from real content: PII Airlock shows the README example crossing the boundary of your machine; Markdown PDF Export draws the A4 portrait page of the front matter example with its 210 × 297 mm dimensions; VitePress plugins shows one Markdown page with the block of each plugin.

Palette:

| Token | Light | Dark |
|---|---|---|
| `--paper` | `#EEF0EB` | `#06131B` |
| `--sheet` (title blocks, figures) | `#F8F9F6` | `#0A1D27` |
| `--ink` | `#06131B` | `#EEF0EB` |
| `--ink-soft` | `#46555C` | `#9FB8C4` |
| `--rule` (hairlines) | `#C3CBC4` | `#1F3B4A` |
| `--frame` (section and block borders) | `#06131B` | `#6F8C99` |
| `--accent` (links, text) | `#007A45` | `#05C36C` |

Family colours, set through `--family` on `[data-family]`, used for numbers, tags, marks and leader lines only:

| Family | Light | Dark |
|---|---|---|
| PII Airlock (`--airlock`) | `#0A6660` | `#5FD0C5` |
| Markdown PDF Export (`--press`) | `#2E4F86` | `#93B4EA` |
| VitePress plugins (`--lesson`) | `#5A47B0` | `#B5A8F2` |

- The header band stays navy (`#06131B`) in both themes, so the logo reads as designed.
- The PII Airlock sheet is `.sealed`: navy-teal (`#0C272B`) in both themes, with `color-scheme: dark` inside.
- Green button: `--green #05C36C` with navy text, `--mint #00E59C` on hover. Never white text on green. Secondary actions are underlined links, not buttons.
- The bright greens fail contrast on light backgrounds: use `--accent` for text.
- The wordmark is written `Matinfo <span class="tech">Tech</span>`: the global `.tech` rule sets "Tech" in `--accent`; the header, on navy, uses `--green`. Pages pass a marked-up title to `PageTitle` in its `title` slot.
- The Swiss red (`#ED0F10`) appears only in the small cross of the home title block.

Fonts, served from the site:

- Archivo (variable, with a width axis, `@fontsource-variable/archivo`): display set wide (`font-stretch: 115–125%`, weight 750–800), text at normal width.
- IBM Plex Mono 400 and 600 (`@fontsource/ibm-plex-mono`): field labels, reference numbers, file names, code.
- Labels are sentence case. No all-caps eyebrows.

Layout: a 12-column grid. Headings of a section sit in the left margin (`.split`), content on the right. Each family on the products page has its own composition (`FamilySheet.astro`). Sections open on a 2 px ink line (`.sheet`).

Themes: follows the system by default. The theme button stores `mt-theme` in `localStorage`; a small inline script in the `<head>` applies it before paint.

## Tone

- English only. Plain, technical, direct. Sentence case.
- Say what a tool does and who it is for. No marketing language, no superlatives, no invented features, numbers or testimonials.
- The READMEs of the repositories and the organization profile are the source of truth. State limits as the README does (beta, not in a store yet, best-effort detection).
- No emoji as icons, no stock illustrations, no fake dashboards, no decorative backgrounds or gradients.
