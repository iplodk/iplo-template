# CMS: Sveltia i `iplodk/site-KUNDE`

Kunden retter banner, åbningstider og priser/menukort i en browser. Rettelsen gemmes i Git, og den statiske side bygges igen. Der er ingen server, database eller login hos os ud over det, der står i [sikkerhed.md](sikkerhed.md).

Den offentlige side er ren HTML. `/admin` serveres fra vores eget origin, uden CDN, er ikke linket fra sitet, og har `noindex`. Besøgende får ingen cookies og ingen sporingskode.

## Hvad kunden kan rette

1. **Banner.** Til eller fra, en tekst, og valgfri start- og slutdato. Datoerne er inklusive og følger dansk kalender (Europe/Copenhagen). Uden datoer vises banneret, så længe det er slået til. Er det slået fra, eller er teksten tom, kommer der intet banner i HTML.
2. **Åbningstider.** Kort tekst, en note under listen og de syv ugedage. Lukkedage slås fra.
3. **Menukort / priser.** Grupper med overskrift og poster (navn, pris, valgfri beskrivelse, evt. varighed).

Alt andet (tema, tekster, anmeldelser, billeder, sider) ligger i koden og kan ikke redigeres i admin.

## Hvor det ligger

| Fil | Rolle |
| --- | --- |
| `src/data/announcement.json` | Banner |
| `src/data/opening-hours.json` | Åbningstider |
| `src/data/menu.json` | Menukort / priser |
| `src/data/editable.ts` | Læser JSON, validerer med `@iplo/template/cms`, og afgør om banneret skal med i dette build |
| `cms.config.mjs` | Editor-config, bygget med `createConfig` fra skabelonen |
| `public/_headers`, `public/robots.txt` | Sikkerhedsheaders (Cloudflare Pages) og `Disallow: /admin/` |
| `public/admin/` | **Genereret** af `npm run build`/`dev`, ikke committet |

Buildet fejler, hvis JSON er i stykker: en ugyldig dato, en åben dag uden tider, en post uden pris, eller en startdato efter slutdatoen. Kunden får også kravene i formularen, men buildet er bagstopperen, og den forrige udgave forbliver live.

Stierne i `cms.config.mjs` er relative til **repoets rod**. Der er ingen `root_dir`: repoet er kunden.

## Datoer sker ved build, ikke ved midnat

Siden er statisk. Et banner med slutdato 24. december forsvinder først, når siden bygges den 25. eller senere. Et commit bygger siden med det samme. Vil I have, at en slutdato rammer af sig selv, kan I oprette en Cloudflare Pages deploy hook og kalde den dagligt (gratis cron, fx fra en GitHub Actions `schedule`). Det er ikke sat op.

## Login

Se [sikkerhed.md](sikkerhed.md): Cloudflare Access foran `/admin`, og enten GitHub-login via sveltia-cms-auth eller brugernavn og adgangskode via Sveltia CMS Additions. Sæt `authBaseUrl` (og `authType: 'additions'`) i `cms.config.mjs`. Uden `authBaseUrl` bruger Sveltia Netlifys login, som kun virker på Netlify.

Kan `main` ikke beskyttes (privat repo på GitHub Free), så læs «Hvad GitHub Free ikke kan» i sikkerhed.md, før `editorialWorkflow: true` bliver en falsk tryghed.

### Lokalt, uden login

På `localhost` kan Chromium (Chrome, Edge) skrive filerne direkte. Firefox og Safari kan ikke.

1. `npm ci` (ingen token nødvendig, skabelonen er offentlig).
2. `npm run dev` (bygger først admin), og åbn `http://localhost:4321/admin/index.html` (brug `index.html` i adressen).
3. Vælg «Work with local repository» og peg på **repoets rod** (mappen med `.git`). I Linux-dialogens adresselinje (Ctrl+L) skal stien bekræftes med Åbn, ikke kun Enter.
4. Ret indhold og gem. Astro genindlæser forsiden.
5. Sæt browserens sprog til dansk, hvis knapperne skal være danske. Datoer gemmes altid som `YYYY-MM-DD`.
6. Commit selv.

`npm test` tjekker data, editor-config, headers og lockfilen. `npm run build` bygger siden.

## Hosting

Cloudflare Pages, bygger ved push til `main`. Byggekommando, miljøvariabler og Access står i [sikkerhed.md](sikkerhed.md). Output er `dist`, Node 22.

## Fordele og ulemper (kort)

- **Fordele:** kunden rører ikke kode; ingen ekstra JavaScript på den offentlige side; indholdet er JSON i Git (diff og rollback); ingen server ud over statisk hosting (og evt. en lille Worker).
- **Ulemper:** det er en formular, ikke «ret på siden»; GitHub-login er friktion for en lille virksomhed; datoer virker først ved næste build; Sveltia er pinnet og opdateres kun, når vi vælger det (ændres i skabelonen); admin fylder cirka 23 MB i `dist`.
