# iplo-template

Den delte Astro-skabelon til IPLO's statiske brochuresider, plus de små hjælpere til Sveltia CMS. Hver kunde har sit eget repo (`iplodk/site-<kunde>`), som afhænger af dette repo via et git-tag.

IPLO laver statiske sider til små lokale virksomheder. Ingen backend, database, SaaS eller portal.

## Hvad er her

```text
src/layouts, components, styles, types   Layout, sektioner, CSS-variabler og typer (importeres som @iplo/template/...)
src/cms/                                  content.js (parsere), admin-config.mjs (createConfig til Sveltia)
src/astro-integration.mjs                 Astro-integration, som sites slår til med integrations: [iplo()]
admin/, bin/iplo-build-admin.mjs          Bundler Sveltia CMS 5.7.0 (pinnet) ind i kundens public/admin
demo/                                     Demo-site (Møller Tømrer & Byg, eksempel, ikke en kunde)
site-skeleton/                            Kopieres ved ny kunde (se docs/ny-kunde.md)
test/                                     node --test
docs/                                     Dokumentation til Mads
```

Roden er selv pakken `@iplo/template`. Det er et bevidst valg: npm kan kun installere **rod-pakken** fra en git-afhængighed, ikke en undermappe. Derfor er der ikke en monorepo med `packages/*` her.

### Brug i et site

```json
"dependencies": {
  "@iplo/template": "git+https://github.com/iplodk/iplo-template.git#v0.1.0",
  "astro": "^7.3.8"
}
```

(Skriv `git+https://` i `package.json`. Når npm selv opdaterer `package-lock.json`, skriver den `resolved` som `git+ssh://git@github.com/...#<sha>`. Ret den linje tilbage til `git+https://github.com/iplodk/iplo-template.git#<sha>`, så CI og Cloudflare henter over https uden SSH-nøgle. Testen fejler, hvis lockfilen står med `git+ssh`. Lockfilen indeholder aldrig et token.)

| Import | Indhold |
| --- | --- |
| `@iplo/template/layouts/BaseLayout.astro` | Layout |
| `@iplo/template/components/sections/*.astro`, `.../layout/*`, `.../ui/*` | Sektioner |
| `@iplo/template/styles/base.css` | Basis-CSS |
| `@iplo/template/types/site` | Typer (`CustomerSiteConfig` m.fl.) |
| `@iplo/template/cms` | `parseAnnouncement`, `parseOpeningHours`, `parseMenu`, `isAnnouncementVisible` |
| `@iplo/template/cms/config` | `createConfig(...)` til `cms.config.mjs` |
| `@iplo/template/astro` | Astro-integration (får Vite til at kompilere `.astro`-filer i `node_modules`) |
| `iplo-build-admin` (bin) | Bygger `public/admin` ud fra sitets `cms.config.mjs` |

`@sveltia/cms` (5.7.0) og `vite` (8.4.2) er pinnet præcist i denne pakke og følger med til sitene. Sitene pinner selv `astro`; skabelonen kræver `^7.3.8` som peer.

Skabelonen bruger CSS-variabler i komponenterne og ingen Tailwind. Der er derfor ingen Tailwind-kilder at scanne i `node_modules`; `.astro`- og `.css`-filerne kompileres af Vite via integrationen.

## Kommandoer

Node.js >= 22.12.

```bash
npm ci
npm test          # indhold, createConfig, pakke-indhold, skelet
npm run dev       # demo-sitet på http://localhost:4321
npm run build     # bygger demo-sitet
```

## Dokumentation

- [docs/ny-kunde.md](docs/ny-kunde.md): opret et nyt kunde-repo trin for trin
- [docs/opdater-skabelon.md](docs/opdater-skabelon.md): hvordan et site tager en ny skabelonversion
- [docs/versionering.md](docs/versionering.md): tags, releases og reglen om hvornår noget flyttes ind i skabelonen
- [docs/adgang-til-skabelonen.md](docs/adgang-til-skabelonen.md): skabelonen er offentlig: ingen token nødvendig for Cloudflare og GitHub Actions (og hvad der gælder, hvis den gøres privat)
- [site-skeleton/docs/sikkerhed.md](site-skeleton/docs/sikkerhed.md) og [cms.md](site-skeleton/docs/cms.md): sikkerhedsmodel og CMS pr. kunde (kopieres med skelettet)

## Hvad blev efterladt hvor

Dette repo kom fra monorepoet `MadsMMP/iplo` (branch `cursor/sveltia-cms-prototype-79e5`, PR #3). Fordelingen:

| Fra monorepoet | Nu |
| --- | --- |
| `packages/template`, `packages/cms` | Her (rod-pakken) |
| `sites/toemrer` | Her som `demo/` (kun demo) |
| `sites/varmestuen`, `sites/bredballe` | Egne repos `iplodk/site-varmestuen`, `iplodk/site-bredballe` |
| `docs/sikkerhed.md`, `docs/cms.md` | Skrevet om pr. site-repo (skelet i `site-skeleton/docs/`) |
| `dashboard/` (localStorage-kladde), `archive/iplo-engine/` (gammel Python-motor), `Koncept.md`, rod-`README`/`AGENTS`/`CLAUDE`, `.vscode/` | Bliver i `MadsMMP/iplo` |
| `iplodk/iplo-engine` | Urørt, eget privat repo |

Git-historikken fra monorepoet er ikke fulgt med; de nye repos starter rent.
