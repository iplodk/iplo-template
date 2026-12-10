# Kundenavn: instruks til agenter

Læs denne fil før du ændrer noget. Dette repo er **én kundes site** (`iplodk/site-KUNDE`). Det er ikke skabelonen.

## Layout

- `src/data/`: indhold. `announcement.json`, `opening-hours.json`, `menu.json` rettes også af kunden i CMS'et og læses af `editable.ts`. Resten af kundens tekster, tema og anmeldelser ligger i `src/data/site.ts`.
- `src/pages/`: siderne. De importerer layouts og sektioner fra `@iplo/template/...`.
- `public/`: billeder, `_headers` (CSP, streng for `/admin`), `robots.txt`. `public/admin/` er genereret og ignoreres af git.
- `cms.config.mjs`: Sveltia-config via `createConfig`. Stier er relative til repoets rod. Sæt aldrig `root_dir`.
- `test/site.test.mjs`: data, config, headers og lockfile. Hold den grøn.
- `docs/sikkerhed.md`, `docs/cms.md`: skrevet til Mads, på dansk.

## Regler

1. **Skabelonen ændres ikke her.** Ligger noget i `node_modules/@iplo/template`, så ret det i `iplodk/iplo-template`, lav et tag, og opdatér tagget i `package.json`. Noget flyttes først ind i skabelonen, når mindst to kunder har brug for det. Indtil da lever det i dette repo.
2. **Ingen hemmeligheder** i koden, i `package-lock.json` eller i `.github/`. `package-lock.json` må aldrig indeholde en URL med token. (Lockfilens `resolved` for skabelonen skal være `git+https://github.com/iplodk/iplo-template.git#<sha>`. npm skriver selv `git+ssh://…`, når den opdaterer lockfilen; ret det tilbage til `git+https://…`. Testen tjekker det.)
3. **Svække ikke `/admin`-CSP'en** i `public/_headers` uden at opdatere `docs/sikkerhed.md`.
4. Ingen backend, database, SaaS eller sporingskode.
5. Kode og kommentarer på engelsk. Dokumentation og commitbeskeder på dansk.

## Kommandoer

Node.js >= 22.12. Skabelonen er offentlig: ingen token nødvendig.

```bash
npm ci
npm run dev
npm test
npm run build
```
