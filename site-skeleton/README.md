# Kundenavn (`iplodk/site-KUNDE`)

Statisk brochureside for Kundenavn, bygget med Astro og den delte skabelon [`iplodk/iplo-template`](https://github.com/iplodk/iplo-template) (pinnet til et tag i `package.json`). Indholdet kan rettes af kunden i Sveltia CMS på `/admin`.

Dette repo indeholder kun denne kundes site, indhold og CMS-konfiguration. Kunden har aldrig adgang til andre repos.

## Krav

- Node.js 22.12 eller nyere
- Læseadgang til det private skabelon-repo (token `TEMPLATE_READ_TOKEN`, se [docs/sikkerhed.md](docs/sikkerhed.md))

## Kommandoer

```bash
# Én gang pr. maskine: lad git bruge tokenet mod skabelonen (gemmes i din globale git-konfiguration)
git config --global url."https://x-access-token:$TEMPLATE_READ_TOKEN@github.com/".insteadOf "https://github.com/"
# Eller brug `gh auth login` og `gh auth setup-git`, hvis din egen konto kan læse skabelonen.

npm ci
npm run dev       # http://localhost:4321, admin på /admin/index.html
npm test          # data, editor-config, headers, lockfile
npm run build     # bygger admin og siden til dist/
```

## Indhold

- Tekster, priser m.m. i `src/data/`. JSON-filerne rettes også af kunden i `/admin`.
- Billeder i `public/img/`.
- Sider i `src/pages/`.

Se [docs/cms.md](docs/cms.md) og [docs/sikkerhed.md](docs/sikkerhed.md).

## Opdatér skabelonen

Ret tagget i `package.json` (`…iplo-template.git#vX.Y.Z`), kør `npm install`, tjek `npm test && npm run build`, og lav en pull request. Se skabelonens `docs/opdater-skabelon.md`.

## Åbne punkter

- (Skriv her, hvad der mangler eller er forældet.)
