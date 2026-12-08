# matinfo-tech.github.io

The website of [Matinfo Tech](https://github.com/matinfo-tech), published at <https://matinfo.tech>.

It presents the organization's open-source tools in three families (PII Airlock, Markdown PDF Export, VitePress plugins) and links to each repository, its documentation and its install channels.

## Develop

Requires Node.js 24 (see `.nvmrc`).

```sh
npm install
npm run dev        # local server with reload
npm run build      # type check, then build to dist/
npm run preview    # serve dist/
```

## Edit the content

| What | Where |
|---|---|
| A tool (name, pitch, install command, links, license; the install command is kept as data and not shown) | `src/content/projects/<tool>.yaml` |
| A family (pitch, audience, example) | `src/content/families.yaml` |
| Site name, tagline, contact, principles | `src/lib/site.ts` |

The schema is in `src/content.config.ts`. A wrong entry fails the build.

Star counts are never written in the content. The build reads them from the GitHub API (`src/lib/github.ts`), and checks that each listed repository is public, not archived, and has the license given in its entry. Without network, a local build still passes and shows no counts. In GitHub Actions, a failed request fails the build, so the last good site stays online.

## Check before publishing

```sh
npm run build
npm run verify       # screenshots (375 px and 1440 px, light and dark), accessibility, links, third-party requests
npm run lighthouse   # Lighthouse on every page, fails under 95
```

`verify` prints the directory of the screenshots. Both commands use the Chromium of Playwright (`npx playwright install chromium` if it is missing).

The icons and the social card are generated files, kept in `public/`:

```sh
npm run icons   # favicon and app icons, from src/assets/logo.png
npm run og      # public/og.png, from scripts/og-card.html
```

The organization profile banner lives in the `.github` repository. It is drawn from `scripts/banner.html`; render it into a clone of that repository:

```sh
npm run banner -- ../github/profile/assets   # banner.png (2048×768) and banner_1280.png (1280×532)
```

## Deployment

`.github/workflows/deploy.yml` builds the site and deploys it to GitHub Pages on each push to `main`, every Monday (to refresh the star counts), and on manual run.

GitHub turns off scheduled workflows after 60 days without activity in the repository. If the weekly run stops, start the workflow once by hand from the Actions tab.

### Pages settings (once)

In the repository, **Settings > Pages**:

1. **Source**: GitHub Actions.
2. **Custom domain**: `matinfo.tech`, then wait for the DNS check to pass.
3. **Enforce HTTPS**: on (available when the certificate is ready, which can take up to an hour).

The repository must be public. It is also worth verifying the domain for the organization (**Organization settings > Pages > Add a domain**), so no other account can claim it.

`public/CNAME` contains `matinfo.tech`. Keep it: it is what ties the deployed site to the domain.

### DNS records (once)

Set these at the DNS provider of `matinfo.tech`:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `matinfo-tech.github.io` |

Leave the existing records of the documentation subdomains (`pii-airlock`, `markdown-pdf`) as they are.

Check the result with `dig matinfo.tech +noall +answer`.

### Effect on the other repositories

With the custom domain set, a repository of the organization that uses Pages without its own domain is served under `matinfo.tech/<repository>/`. For example the quiz plugin docs move from `matinfo-tech.github.io/vitepress-plugin-quiz/` to `matinfo.tech/vitepress-plugin-quiz/` (the old address redirects). For this reason the pages of this site live under `/products/`, never under a path that could be a repository name.

## Privacy

The site sets no cookies, has no analytics and loads nothing from other servers. Fonts come from npm packages and are served from the site. `npm run verify` fails if a page makes a request to another host.
