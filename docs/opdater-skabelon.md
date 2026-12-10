# Opdatér skabelonen i et site

Et site er pinnet til et tag i `package.json`. Det opdaterer sig aldrig selv.

1. Se hvad der er nyt: skabelonens [releases](https://github.com/iplodk/iplo-template/releases). Læs især «Ændrer adfærd» og «Brud».
2. Opret en gren i site-repoet:
   ```bash
   git switch -c skabelon-v0.2.0
   ```
3. Ret tagget i `package.json`:
   ```json
   "@iplo/template": "git+https://github.com/iplodk/iplo-template.git#v0.2.0"
   ```
4. Installér (kræver læseadgang, se [adgang-til-skabelonen.md](adgang-til-skabelonen.md)):
   ```bash
   npm install
   ```
   `package-lock.json` får en ny commit-sha. Tjek med `git diff package-lock.json`, at der kun er skiftet commit-sha for `iplodk/iplo-template` (står der `git+ssh://…`, så ret det til `git+https://github.com/iplodk/iplo-template.git#<sha>`) og ingen token.
5. `npm test && npm run build`, og kig siden igennem lokalt (`npm run dev`) hvis release-noten nævner visuelle ændringer.
6. Commit (`Opdatér skabelonen til v0.2.0`) og åbn en pull request. CI skal være grøn, før I merger. Cloudflare Pages laver en preview-build af grenen.
7. Merge. Cloudflare bygger `main`.

Skal en kunde blive på en gammel version, er det i orden. Skabelonen er ikke bagudkompatibel fra version til version, før den når 1.0.
