# Sikkerhed for Kundenavn (`iplodk/site-KUNDE`)

Kort version: **repoet er grænsen.** Denne kunde har sit eget private GitHub-repo, og CMS-loginet får kun skriveadgang til netop dette repo. Ovenpå ligger tre lag: Cloudflare Access foran `/admin`, et commit-login der er scopet til repoet, og det der kan sikres på `main`. Intet af det koster penge, men et enkelt punkt (beskyttet `main` på et privat repo) kræver en betalt GitHub-plan. Det står under «Hvad GitHub Free ikke kan».

Det jeg ikke har kunnet verificere (ingen adgang til jeres konti, ingen browser), er markeret **[tjek]**.

## Hvad der er gjort i koden

- Sveltia er pinnet til `@sveltia/cms` **5.7.0** (ingen `^`/`~`) i skabelonen og bundles med Vite ved build (`iplo-build-admin`, kaldt af `npm run admin`). Der er ingen `<script>` fra unpkg.
- Skrifttyper og ikoner (Source Sans 3, Noto Mono, Material Symbols) kommer fra pakken og serveres fra `/admin/assets/`.
- Bundlen indeholder stadig URL'er som tekststrenge til funktioner, vi ikke bruger (AI, stockfotos, cloud-lager, emoji og kodefarver fra unpkg, GitHubs statusside). CSP'en blokerer dem, så der hentes ikke noget udefra.
- `public/_headers` sætter headers (se nedenfor). `/admin` har `noindex` som meta og som `X-Robots-Tag`, og `robots.txt` har `Disallow: /admin/`.
- `cms.config.mjs` har `repo: iplodk/site-KUNDE`, ingen `root_dir`, og editoren kender kun `src/data/*.json` og `public/uploads`. `test/site.test.mjs` fejler, hvis det ændres.
- Skabelonen hentes med et læse-token (se «Adgang til skabelonen»). Tokenet står aldrig i koden eller i `package-lock.json`. Testen tjekker det.

**Ikke testet:** `/admin` er ikke åbnet i en browser under den endelige CSP. Gør det første gang (se tjeklisten). Rammer CSP'en noget, viser konsollen «Refused to …».

## CSP for /admin

| Direktiv | Værdi | Hvorfor |
| --- | --- | --- |
| `default-src` | `'none'` | Alt andet skal åbnes eksplicit |
| `script-src` | `'self' 'wasm-unsafe-eval'` | Ingen inline-scripts. `wasm-unsafe-eval` er kun til Sveltias billedoptimering ved upload |
| `style-src` | `'self' 'unsafe-inline'` | Sveltias UI injicerer styles. Den eneste lempelse, der ikke kan undgås |
| `connect-src` | `'self' data: https://api.github.com` | REST og GraphQL ligger begge på api.github.com. `data:` bruges af Sveltia til et indlejret billede. Statustjekket mod githubstatus.com blokeres bevidst (kun en konsolfejl) |
| `img-src` | `'self' data: blob: https://avatars.githubusercontent.com` | Brugerens avatar |
| `font-src`, `worker-src` | `'self'`, `'self' blob:` | Lokale fonte og workers |
| `frame-ancestors`, `frame-src`, `object-src`, `base-uri`, `form-action` | `'none'` | Ingen iframes, ingen formularer |

Login-vinduet (popup til auth-workeren) er en navigation og kræver ingen `connect-src`. Vælger I **Sveltia CMS Additions**, skal workerens origin tilføjes to gange i `connect-src`, som `https://…` og `wss://…` (Sveltias egen anbefaling). Sæt ikke `Cross-Origin-Opener-Policy: same-origin` på `/admin`, det kan bryde login-popuppen.

Den offentlige side har en løsere CSP, fordi Astro lægger ét lille script og et style-blok inline, og skabelonen bruger Google Fonts og et Google Maps-embed efter klik. `_headers` fletter alle regler, der matcher. Derfor fjerner `/admin`-reglen den offentlige CSP og Referrer-Policy med `! Header` (Cloudflare-syntaks) og sætter sine egne.

Øvrige headers på hele sitet: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. `/admin` får `no-referrer` og `Cache-Control: no-store`.

## Lag 1: Cloudflare Access foran /admin og *.pages.dev

Access er standard-afvisning: den, der ikke matcher en Allow-regel, kommer ikke ind. Med login-metoden e-mail-engangskode (one-time PIN) og en **Emails**-regel får kun kundens adresse en kode.

- Cloudflares dokumentation siger, at en Access-applikation kan scopes til en sti som `/admin`. En wildcard-sti `/admin/*` dækker ikke selve `/admin`, så opret begge stier. **[tjek]** at begge er beskyttet, når I har oprettet dem.
- Antal brugere på gratisplanen: Zero Trust Free har historisk været gratis op til 50 brugere. **[tjek]** i dashboardet, før I lover noget. Her bruges kun få adresser pr. kunde.
- Pages-projektets «Enable access policy» beskytter kun preview-URL'er, ikke produktionsdomænet. Opret derfor en separat Access-applikation for hostnavnet (eget domæne) og en for `<projekt>.pages.dev`. Ellers kan `/admin` nås på `pages.dev` uden om. **[tjek]** i browseren.
- Allow-politikken må ikke bare sige «One-time PIN som login-metode». Det åbner for enhver med en mailadresse. Brug **Emails** som Include-regel.
- **Hvad Access ikke gør:** den beskytter siden `/admin`, ikke GitHub. Skriveadgang afgøres af commit-tokenet (lag 2).

## Lag 2: commit-login scopet til dette ene repo

To officielt understøttede veje. Begge ender i et kortvarigt GitHub-token i kundens browser. **Forskellen fra monorepoet:** tokenet kan højst skrive i `iplodk/site-KUNDE`, fordi det er det eneste repo, kunden har adgang til. Det er GitHub selv, der håndhæver det.

**A. GitHub-login via sveltia-cms-auth** (officiel, én Cloudflare Worker, gratis)

- Kunden skal have en **GitHub-konto** og være inviteret som collaborator med **Write** på kun dette repo. Kunden må ikke være medlem af organisationen og må ikke have adgang til andre repos.
- Workeren kræver `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` og `ALLOWED_DOMAINS` (kun kundens domæne). Callback er `<worker-url>/callback`. README'en anbefaler en GitHub App frem for en OAuth-app. Adgangstokens udløber efter 8 timer og fornyes med et refresh-token på cirka 6 måneder.
- Med en GitHub App er et brugertoken begrænset til det, både brugeren og appens installation må. Installér appen **kun på dette repo**.
- I `cms.config.mjs`: `authBaseUrl: 'https://<worker>.workers.dev'`.

**B. Sveltia CMS Additions** (officielt, selv-hostet Worker + Durable Object, gratis Workers-plan)

- Kunden logger ind med **brugernavn og adgangskode** og behøver ingen GitHub-konto. Det står i Additions' egen dokumentation. Rollerne er admin, editor og viewer.
- Tjenesten bruger en GitHub App og udsteder kortvarige tokens. Indholdet går direkte mellem browser og GitHub.
- I `cms.config.mjs`: `authBaseUrl` til workerens URL og `authType: 'additions'`.
- Ærlig begrænsning (Additions' egne ord): **tokens kan ikke begrænses til bestemte filer eller grene**. Roller gælder hele repoet. Derfor er repo-grænsen vigtig: installér GitHub-appen **kun på dette ene repo**, og brug **én app og én worker pr. kunde**. Deler flere kunder en app, afhænger isolationen af Additions' håndtering af installationer, og det har jeg ikke kunnet læse mig til. **[tjek]**
- Additions er ung. Dokumentationen angiver ingen stabilitetsmærkat, så følg udgivelserne.

**Anbefaling:** Cloudflare Access som første lås, og **B (Additions)** hvis kunden ikke kan eller vil have en GitHub-konto, ellers A. Kodeord til selve CMS'et udover Additions findes ikke i officielle docs for A, så antag det ikke.

Fine-grained token i stedet for en app (nødløsning, ikke anbefalet til kunden): Contents: read/write på dette ene repo. Tokens udløber, og de hører til en persons konto.

GitHub-commits fra CMS'et bliver GPG-signeret og markeret som verificeret (Sveltias GitHub-side).

## Hvad er grænsen nu?

| Mekanisme | Hvad den gør | Håndhævet? |
| --- | --- | --- |
| **Eget repo pr. kunde** | Kundens token kan højst skrive i dette ene repo. Andre kunder og skabelonen er uden for rækkevidde | **Ja. Den hårde grænse** |
| GitHub App / collaborator kun på dette repo | Gør, at grænsen faktisk gælder for kundens login | Ja, hvis den er sat op som beskrevet |
| `createConfig` (kun `src/data`, `public/uploads`) | Editoren viser kun de tre indholdsgrupper | Kun i brugerfladen. Tokenet kan stadig skrive i hele *dette* repo |
| Cloudflare Access | Kun godkendte e-mails når `/admin` | Ja, men beskytter siden, ikke GitHub |
| Build fejler på ugyldigt indhold | Et ødelagt JSON-dokument giver en fejlet build, og den forrige version bliver stående live | Ja (Cloudflare udgiver kun vellykkede builds) |
| Ruleset / beskyttet `main`, pull request-krav, ingen force-push | Kunden kan ikke udgive uden review | **Kræver betalt plan på private repos, se nedenfor** |
| CODEOWNERS | Review fra ejer | Filen virker, men kravet kan ikke håndhæves uden betalt plan |

Hvad en misbrugt kundekonto højst kan: ændre indhold, kode og workflows i dette ene repo (og dermed den ene kundes site). Den kan ikke røre andre kunder, skabelonen eller jeres organisation. Rul tilbage med `git revert` eller i Cloudflare Pages → Deployments → «Rollback».

## Hvad GitHub Free ikke kan

GitHubs plan-oversigt lister **protected branches, code owners-krav og krævede reviewere som funktioner til GitHub Team**, ikke til Free, for private repos. Rulesets står som tilgængelige for Team og Enterprise. Jeg har ikke kunnet oprette repoet og afprøve det selv (mit token kunne ikke oprette repos), så **[tjek]** i `Settings → Rules → Rulesets` på repoet: kommer der «Upgrade to GitHub Team», er det bekræftet.

Det betyder på Free + privat repo: du kan **ikke** forhindre en konto med Write i at pushe direkte til `main`, tvinge-pushe eller slette grenen. Valgmuligheder, enkleste først:

1. **Accepter det, og begræns skaden.** Kun kundens egen konto har Write. Ingen anden har adgang. Cloudflare beholder tidligere deployments (rollback). Ugyldigt indhold fejler i build. Det er rimeligt for en brochureside med tre JSON-filer. Skriv det ned over for kunden.
2. **Editorial workflow** (`editorialWorkflow: true` i `cms.config.mjs`): hver rettelse bliver en pull request, og I godkender dem. Uden beskyttet `main` er det en arbejdsgang, ikke en lås: kunden *kan* teknisk set stadig pushe direkte eller merge selv. Brug kun, hvis I vil have processen.
3. **Opgradér organisationen til GitHub Team** (betalt, pris pr. bruger pr. måned, tjek aktuel pris). Så virker rulesets med PR-krav, blokering af force-push/sletning og «Require review from Code Owners». Det koster penge, og det er imod «gratis», så det er jeres valg.
4. **Gør kundens repo offentligt.** Rulesets er gratis på offentlige repos. Siden er allerede offentlig, men repoet ville også vise commit-historik, kundens indhold i JSON og konfigurationen. Kun relevant, hvis der aldrig kommer noget fortroligt i repoet. Ikke anbefalet som standard.
5. **Cloudflare som port.** Sæt Pages' produktionsgren til `main`, og lad CMS'et skrive til en anden gren, som I selv fletter ind. Kræver `branch: 'indhold'` i `cms.config.mjs` og manuel merge. Det er en rigtig lås, fordi kundens token ikke kan ændre, hvad Cloudflare udgiver, men uden gren-beskyttelse kan kunden stadig pushe til `main`, hvis de bygger deres eget kald. Kun nyttig sammen med valg 3.

## Adgang til skabelonen

Siden afhænger af det private repo `iplodk/iplo-template`. Build-systemet skal kunne læse det.

**GitHub Actions:** secret `TEMPLATE_READ_TOKEN` (repo- eller organisations-secret). Workflowet i `.github/workflows/ci.yml` fejler med en forståelig besked, hvis den mangler, og skriver ikke tokenet til disk.

**Cloudflare Pages:** miljøvariablen `TEMPLATE_READ_TOKEN` (type Secret) og denne byggekommando:

```bash
git config --global url."https://x-access-token:${TEMPLATE_READ_TOKEN}@github.com/".insteadOf "https://github.com/" && npm ci && npm run build
```

Tokenet er en **fine-grained personal access token**: Resource owner `iplodk`, Repository access: *Only select repositories* → `iplo-template`, Permissions: **Contents: Read-only** (Metadata read følger automatisk). Sæt en udløbsdato (fx 1 år) og en kalenderpåmindelse; når den udløber, fejler alle builds. Organisationen skal tillade fine-grained tokens til private repos (Org → Settings → Personal access tokens). Se skabelonens `docs/adgang-til-skabelonen.md` for deploy key og for alternativet at gøre skabelonen offentlig.

## Manuelle trin, i rækkefølge

Intet af dette er gjort af koden eller på kontoerne.

**1. GitHub (organisationen `iplodk`)**
1. Slå krav om to-faktor til for organisationen: Org → Settings → Authentication security → Require two-factor authentication. Slå 2FA til på din egen konto først.
2. Opret repoet `iplodk/site-KUNDE` som **Private** (hvis det ikke allerede findes) og push koden.
3. Settings → General → Features: slå ting fra, I ikke bruger (Wiki, Projects). Slå «Allow auto-merge» fra.
4. Settings → Actions → General: «Workflow permissions» = *Read repository contents*. Fork pull requests: ikke relevant for privat repo.
5. Settings → Secrets and variables → Actions → New repository secret: `TEMPLATE_READ_TOKEN` (se ovenfor), hvis den ikke er en organisations-secret.
6. Ruleset/branch protection på `main` (pull request kræves, ingen force-push, ingen sletning, «Require review from Code Owners»): se «Hvad GitHub Free ikke kan». Er planen Free, spring over og vælg en af mulighederne dér.
7. `.github/CODEOWNERS` ligger allerede i repoet (`* @MadsMMP`). Ret brugernavnet, hvis det er et andet.
8. Commit-login (vælg A eller B):
   - **A:** opret en GitHub App (Org → Settings → Developer settings → GitHub Apps): callback `<worker-url>/callback`, Repository permissions: *Contents: Read and write* (og *Pull requests: Read and write*, hvis editorial workflow). Installér den **kun på `site-KUNDE`**. Notér Client ID og opret en Client secret. Inviter kunden som collaborator (Write) på dette ene repo.
   - **B:** Additions' opsætningsguide opretter appen. Installér den **kun på `site-KUNDE`**.

**2. Cloudflare**
1. Slå to-faktor til på kontoen. Giv kun nødvendige roller.
2. Deploy auth-workeren (A: sveltia-cms-auth, B: Additions), **én pr. kunde**. Sæt `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (som Secret) og `ALLOWED_DOMAINS` til kundens domæne. Ved B: `ADMIN_SECRET` på mindst 32 tegn, gemt i en kodeordsmanager, og slå Production-URL til.
3. Workers & Pages → Create → Pages → Connect to Git. Installér Cloudflares GitHub-app **kun på de repos, der skal bygges** (ikke «All repositories»). Vælg `site-KUNDE`.
4. Byggeindstillinger: Framework preset *None*, byggekommando som ovenfor (med `git config …`), output `dist`, miljøvariabler `NODE_VERSION=22` og `TEMPLATE_READ_TOKEN` (Secret).
5. Zero Trust → Access → Applications → Add → Self-hosted:
   - Applikation 1: hostnavn = kundens domæne, stier `/admin` og `/admin/*`.
   - Applikation 2: hostnavn = `<projekt>.pages.dev`, stier `/admin` og `/admin/*` (eller hele hostnavnet, hvis I vil have preview lukket helt).
   - Policy (begge): Action *Allow*, Include → **Emails** = kundens adresse (og jeres). Login-metode: One-time PIN.

**3. Kode (i dette repo)**
1. `cms.config.mjs`: sæt `authBaseUrl` (og `authType: 'additions'` ved B). Ved B: tilføj workerens `https://…` og `wss://…` i `connect-src` i `public/_headers`.
2. Commit via pull request (eller direkte, hvis I valgte det i trin 1.6) og kør tjeklisten.

## Tjekliste før kunden får adgang

- [ ] 2FA er påkrævet i organisationen, og på din GitHub- og Cloudflare-konto
- [ ] Repoet er **Private**, og kunden er den eneste udefra med adgang (Settings → Collaborators)
- [ ] Kunden har ikke adgang til andre repos (prøv at logge ind som kunden og åbn et andet repo: 404)
- [ ] GitHub-appen er installeret **kun** på dette repo (Org → Settings → GitHub Apps → Configure)
- [ ] `TEMPLATE_READ_TOKEN` er læse-only på kun `iplo-template`, og dens udløbsdato er skrevet i kalenderen
- [ ] CI er grøn (ikke «TEMPLATE_READ_TOKEN mangler»)
- [ ] `/admin` kræver mailkode, og en ukendt adresse afvises
- [ ] `https://<projekt>.pages.dev/admin` er også bag Access
- [ ] `/admin` åbner uden «Refused to…» i konsollen (CSP)
- [ ] Netværksfanen viser ingen anmodninger til unpkg, jsdelivr eller andre fremmede domæner
- [ ] Login via valgt vej virker, og et gem laver et commit (eller en PR)
- [ ] Ugyldigt indhold (fx en slutdato før startdatoen) fejler buildet, og den gamle side bliver stående
- [ ] Direkte push til `main` afvises for kundens konto (kun hvis I har en plan, hvor det kan håndhæves; ellers noteret som accepteret risiko)
- [ ] Svar-headers på `/admin` og `/` ligner `public/_headers` (tjek i browserens netværksfane)

## Kilder

- github.com/sveltia/sveltia-cms og sveltiacms.app/docs (GitHub-backend, Additions, CSP)
- github.com/sveltia/sveltia-cms-auth
- developers.cloudflare.com: Pages → Headers, Pages → Known issues, Zero Trust → Access (application paths, policies)
- docs.github.com: GitHub's plans (funktioner pr. plan), About rulesets, Fine-grained personal access tokens
