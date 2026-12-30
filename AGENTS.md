# Cogore for Obsidian

The plugin reads `labs.json`, `study/graph.json` and `study/cards/<track>.json` of cogore.com and shows labs from
`/embed/labs/`. The site makes them in loruorg/cogore.

- `src/labs.ts` and `src/cards.ts` import no `obsidian`, so Node tests them.
- Never send anything from the vault.

Before a push: `npm run lint`, `npm run build` and `npm test`. `test/obsidian/run.mjs` runs the plugin in a real
Obsidian on Linux.

Release: raise the version in `manifest.json`, `package.json` and `versions.json`, push, then make a GitHub release
with the tag `X.Y.Z` (no `v`) and the files `main.js`, `manifest.json` and `styles.css`.
