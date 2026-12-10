# Adgang til skabelonen

**Valgt: skabelonen `iplodk/iplo-template` er offentlig** (Mads oprettede den sådan 10. december 2026). Sitene henter den med `npm ci` fra `git+https://github.com/iplodk/iplo-template.git#vX.Y.Z`. Der er ingen kundedata i skabelonen, kun fiktivt demoindhold (Møller Tømrer & Byg). Kunde-repoerne er private.

## Hvad det betyder

- **GitHub Actions** i site-repoerne kører `npm ci` uden secrets.
- **Cloudflare Pages:** byggekommando `npm run build`, output `dist`, miljøvariabel `NODE_VERSION=22`. Ingen secrets.
- **Lokalt:** `npm ci` virker uden login.
- Der er ingen token at oprette, rotere eller miste, og ingen builds, der fejler, fordi en token er udløbet.
- Rulesets og branch protection er gratis på offentlige repos, så skabelonens `main` kan beskyttes uden betalt plan.

**Pas på:** alt i skabelonen kan læses og kopieres af alle: komponenter, CSS, designsystem, admin-opsætning og CSP. Det giver ikke adgang til noget, men læg aldrig kundenavne, CVR, kundebilleder eller tokens i skabelonen. Det er svært at fortryde, fordi forks og kloner kan blive liggende.

## Lockfilen

`package.json` bruger `git+https://…`. Når npm selv opdaterer `package-lock.json` (fx ved `npm install`), skriver den `resolved` som `git+ssh://git@github.com/...`. Ret den linje tilbage til `git+https://github.com/iplodk/iplo-template.git#<sha>`. Testen i site-repoerne fejler, hvis der står `git+ssh`.

## Hvis skabelonen senere skal være privat

Så skal Cloudflare Pages og GitHub Actions have en læseadgang:

- **Fine-grained token (read-only):** Resource owner `iplodk`, *Only select repositories* → `iplo-template`, Permissions: **Contents: Read-only**. Lægges som secret `TEMPLATE_READ_TOKEN` i Actions og som Secret i Pages. Byggekommando hos Cloudflare:
  ```bash
  git config --global url."https://x-access-token:${TEMPLATE_READ_TOKEN}@github.com/".insteadOf "https://github.com/" && npm ci && npm run build
  ```
  Tokenet hører til en person og udløber.
- **SSH deploy key (read-only)** på `iplo-template`: hænger ikke på en person, men kræver mere opsætning (privat nøgle som secret og omskrivning til `git@github.com:`).
