# Ny kunde: opret et kunde-repo

Hver kunde får sit eget private repo `iplodk/site-<kunde>`. Skelettet i `site-skeleton/` er startpunktet. Eksemplet nedenfor bruger kunden `eksempel`.

## 1. Opret repoet

```bash
gh repo create iplodk/site-eksempel --private --description "IPLO: site for Eksempel"
```

## 2. Kopiér skelettet

```bash
git clone https://github.com/iplodk/iplo-template.git
mkdir site-eksempel
cp -R iplo-template/site-skeleton/. site-eksempel/
cd site-eksempel
```

Erstat pladsholderne `KUNDE` (kort navn, små bogstaver) og `Kundenavn` (visningsnavn):

```bash
grep -rl --exclude-dir=node_modules -e KUNDE -e Kundenavn . | xargs sed -i 's/KUNDE/eksempel/g; s/Kundenavn/Eksempel ApS/g'
```

(På macOS: `sed -i ''`.) Tjek dernæst `package.json`: tagget i `@iplo/template` skal være den version, du vil bruge (skelettet peger på den version, det blev taget fra).

## 3. Udfyld kundens indhold

- `src/data/site.ts`: navn, tema (farver, fonte), CVR, adresse, anmeldelser, praktiske punkter.
- `src/data/announcement.json`, `opening-hours.json`, `menu.json`: startindhold (kunden retter dem senere i `/admin`).
- `src/pages/index.astro`: vælg sektioner. Tilføj kundens billeder i `public/img/`.
- `cms.config.mjs`: kun hvis kunden skal have færre grupper (`sections: ['banner','hours']`) eller andre ord (`menu: { label: 'Priser', duration: true }`).
- Slet ikke `public/_headers` eller `robots.txt`. `.github/CODEOWNERS`: tjek brugernavnet.
- Skriv README'ens «Åbne punkter».

## 4. Installér, test, byg

Git skal kunne læse det private skabelon-repo. Er du logget ind med `gh auth login` og `gh auth setup-git`, og din konto kan læse `iplo-template`, virker det. Ellers: se [adgang-til-skabelonen.md](adgang-til-skabelonen.md).

```bash
npm install          # opretter package-lock.json
npm test
npm run build
```

Tjek at `package-lock.json` peger på `iplodk/iplo-template.git#<sha>` (npm skriver `git+ssh://git@github.com/...`, det er normalt og henter stadig over https) og ikke indeholder et token (testen tjekker det).

## 5. Første commit og push

```bash
git init -b main
git add .
git commit -m "Første version af eksempel-sitet"
git remote add origin https://github.com/iplodk/site-eksempel.git
git push -u origin main
```

Ét commit pr. logisk trin er pænere (skelet, indhold, config).

## 6. Opsætning af adgang og hosting

Følg «Manuelle trin, i rækkefølge» i `docs/sikkerhed.md` i det nye repo: secret `TEMPLATE_READ_TOKEN`, Cloudflare Pages, Access, commit-login, og tjeklisten. Opret **ikke** kundens login, før tjeklisten er gennemgået.

## Husk

- Kunden får kun adgang til sit eget repo. Aldrig til skabelonen eller andre repos.
- Mangler skelettet noget, er det en fejl i skelettet. Ret det her i skabelonen, ikke kun i kundens kopi.
- Noget kundespecifikt (egen parser, egen sektion) bliver i kundens repo, indtil mindst to kunder har brug for det. Se [versionering.md](versionering.md).
