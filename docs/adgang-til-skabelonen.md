# Adgang til det private skabelon-repo

Sitene henter skabelonen med `npm ci` fra `git+https://github.com/iplodk/iplo-template.git#vX.Y.Z`. Er repoet privat, skal Cloudflare Pages og GitHub Actions have en læse-token. Der er to veje.

## A. Privat skabelon + læse-token (anbefalet, hvis skabelonen skal være privat)

### Token

Opret en **fine-grained personal access token** (GitHub → din profil → Settings → Developer settings → Personal access tokens → Fine-grained tokens):

- Resource owner: `iplodk`
- Repository access: *Only select repositories* → `iplodk/iplo-template`
- Permissions: **Contents: Read-only** (Metadata: Read-only kommer automatisk). Intet andet.
- Udløb: højst et år. Sæt en kalenderpåmindelse. Udløber den, fejler alle site-builds.

Organisationen skal tillade fine-grained tokens til private repos (Org → Settings → Personal access tokens → Settings). Er godkendelse slået til, skal en owner godkende tokenet.

Ulempe: tokenet hører til din personlige konto. Forlader du organisationen, holder det op med at virke. Overvej en separat «bot»-konto med læseadgang kun til `iplo-template` (en ekstra gratis konto), hvis IPLO får flere personer.

### Cloudflare Pages

Pages-projektet → Settings → Variables and Secrets → tilføj **Secret** `TEMPLATE_READ_TOKEN` (production og preview) og `NODE_VERSION=22`. Byggekommando:

```bash
git config --global url."https://x-access-token:${TEMPLATE_READ_TOKEN}@github.com/".insteadOf "https://github.com/" && npm ci && npm run build
```

Output-mappe: `dist`. Kommandoen omskriver kun `https://github.com/`-URL'er i det flygtige byggemiljø. Lockfilen indeholder stadig den token-frie URL.

### GitHub Actions

Secret `TEMPLATE_READ_TOKEN` (repo-secret pr. site, eller én organisations-secret med adgang til de relevante repos, så den kun skal oprettes en gang: Org → Settings → Secrets and variables → Actions). Skelettets `ci.yml` bruger den via miljøvariabler (`GIT_CONFIG_*`), så den aldrig bliver skrevet til disk, og fejler med en forklarende besked, hvis den mangler. Pull requests fra forks og fra Dependabot får ikke secrets. Det er forventet, at CI fejler dér.

### Deploy key (alternativ)

En SSH deploy key (read-only) på `iplo-template` hænger ikke på en person og kan ikke bruges til andet. Til gengæld skal den bruges over SSH (privat nøgle som secret, `GIT_SSH_COMMAND` og en omskrivning af URL'en til `git@github.com:`). Det er mere opsætning i både Cloudflare og Actions. Brug kun, hvis tokenens personbinding er et problem.

## B. Gør kun skabelon-repoet offentligt

Så skal hverken Cloudflare eller Actions have nogen token, og byggekommandoen er bare `npm ci && npm run build`. Kundedata ligger ikke i skabelonen (kun fiktive demoindhold, Møller Tømrer & Byg). Kunde-repoerne forbliver private.

**Fordele**
- Ingen token at oprette, rotere eller miste. Ingen builds, der pludselig fejler, fordi en token er udløbet.
- Færre bevægelige dele i hver kundes Cloudflare- og Actions-opsætning.
- Branch-regler og rulesets virker gratis på offentlige repos (relevant for skabelonen selv).

**Ulemper**
- Komponenter, CSS og designsystem bliver læsbare og kopierbare for alle. (Den færdige side viser allerede HTML og CSS, men ikke kildekoden og den måde, den er sat sammen på.)
- Admin-opsætningen og CSP'en bliver offentlig. Det er ikke en hemmelighed, der giver adgang, men en angriber får et overblik gratis.
- Ikke let at fortryde: forks og kloner kan blive liggende, selv om repoet gøres privat igen.
- Alt, der nogensinde kommer i skabelonen, skal kunne tåle at være offentligt. Ingen kundenavne, CVR, billeder eller tokens. Der er en regel for det i `AGENTS.md`.

**Vurdering:** er skabelonen ikke selve produktet, og det er designet på de levende sider, kunderne betaler for, er B den enkleste og fuldt forsvarlig. Vil I beskytte designsystemet som immaterielt aktiv, eller kan I ikke leve med risikoen for en udløbet token midt i en kundes rettelse, så vælg A.

Skift mellem A og B er nemt: pakken hentes med samme URL. Gøres repoet offentligt, kan byggekommandoerne bare miste `git config …`-delen, og `TEMPLATE_READ_TOKEN`-tjekket i CI kan fjernes (en token der ikke bruges, gør ikke skade).
