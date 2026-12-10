# iplo-template: instruks til agenter

Læs denne fil før du ændrer kode. Dette repo er den **delte skabelon** til IPLO's kundesider. Kundesiderne ligger i egne repos (`iplodk/site-<kunde>`) og afhænger af et tag herfra.

## Layout

- Roden er selv pakken `@iplo/template`. Den kan installeres fra git, fordi npm kun kan installere rod-pakken.
- `src/layouts`, `src/components`, `src/styles`, `src/types`: Astro-layouts, sektioner, CSS-variabler og typer. Eksporteres via `exports` i `package.json`.
- `src/cms/`: `content.js` (+ `content.d.ts`), `admin-config.mjs` (`createConfig`). Plain JavaScript med vilje: Node kan ikke køre TypeScript fra `node_modules`, og sites tester med `node --test`.
- `src/astro-integration.mjs`: Vite `ssr.noExternal` så `.astro`-filer fra `node_modules` kompileres.
- `admin/`, `bin/iplo-build-admin.mjs`: bundler `@sveltia/cms` (pinnet) til kundens `public/admin`.
- `demo/`: demo-site (Møller Tømrer & Byg, fiktiv). Bruger skabelonen via `file:..` og bygges i CI. Ikke en kunde.
- `site-skeleton/`: kopieres ved ny kunde. Rettes skelettet, så ret `docs/ny-kunde.md` og `test/skeleton.test.mjs` med.
- `docs/`: dansk, til Mads.

## Regler

1. **Noget flyttes først ind i skabelonen, når mindst to kunder har brug for det.** Kundespecifikt hører til i kundens repo.
2. Ingen kundedata, CVR, kundebilleder eller hemmeligheder i dette repo. Det kan blive offentligt (se `docs/adgang-til-skabelonen.md`). Demoindhold er fiktivt.
3. `@sveltia/cms` og `vite` er pinnet præcist. Ændr dem kun bevidst, med release og tjek af CSP.
4. Brud i komponent-props, `exports` eller `createConfig` kræver ny version og en release-note (`docs/versionering.md`). Flyt aldrig et tag.
5. Skelettets `@iplo/template`-tag skal passe til `package.json`-versionen (testen tjekker det).
6. Designprincipper fra IPLO: ingen overflødig støj eller bureau-sprog, sektioner med varianter, 0 KB unødvendig JavaScript, statisk HTML. Åbningstider tilpasses branchen (ugestribe, badge, liste).
7. Ingen backend, database, SaaS eller portal.

Kode og kommentarer på engelsk. Dokumentation og commitbeskeder på dansk.

## Kommandoer

Node.js >= 22.12.

```bash
npm ci
npm test
npm run dev      # demo
npm run build    # demo
```
