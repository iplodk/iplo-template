# Versionering og releases

## Regel: hvornår flyttes noget ind i skabelonen?

**Noget flyttes først ind i skabelonen, når mindst to kunder har brug for det.** Indtil da lever det i den ene kundes repo. Det holder skabelonen lille og undgår, at én kundes særtilfælde bliver alles problem. Når den anden kunde har samme behov, flyttes koden ind i skabelonen (med test), og begge sites opdateres til den nye version og sletter deres kopi.

Kundens egne sektioner, parsere, tekster og tema bliver i kundens repo. Banner, åbningstider og menukort/priser er i skabelonen, fordi både Varmestuen og Bredballe bruger dem.

## Versioner

Semver med tags af formen `vX.Y.Z`. Mens versionen er `0.x`:

- **minor** (`0.2.0`): nye eller ændrede komponenter/props, nye `createConfig`-valg, alt der kan ændre et sites udseende eller kræver ændring i sitet.
- **patch** (`0.1.1`): fejlrettelser, der ikke ændrer brug.
- Fra `1.0.0` følger det semver: brud = major.

Et tag flyttes aldrig, når det er brugt af et site. Er der en fejl, laves et nyt patch-tag.

## Release-flow

1. Arbejd på en gren, lav en pull request, og få CI grøn (`npm test`, `npm run build`).
2. Merge til `main`.
3. På `main`: hæv `version` i `package.json` (og i `package-lock.json` via `npm install --package-lock-only`) og `site-skeleton/package.json` (tagget i `@iplo/template`). `test/skeleton.test.mjs` fejler, hvis de to ikke passer sammen.
4. Commit: `Version 0.2.0`.
5. Tag og release:
   ```bash
   git tag -a v0.2.0 -m "Version 0.2.0"
   git push origin main v0.2.0
   gh release create v0.2.0 --title "v0.2.0" --notes "..."
   ```
   Noterne skal have overskrifterne «Nyt», «Ændrer adfærd» og «Brud».
6. Opdatér sites efter [opdater-skabelon.md](opdater-skabelon.md), ét ad gangen.

## Sveltia og Vite

`@sveltia/cms` og `vite` er pinnet præcist i skabelonens `package.json` og testet (`test/package.test.mjs`). Opdatering er en bevidst ændring med en release, fordi den ændrer `/admin` hos alle kunder. Tjek CSP'en i `site-skeleton/public/_headers` mod den nye version, og opdatér `docs/sikkerhed.md`.
