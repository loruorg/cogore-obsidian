# Cogore for Obsidian

Put a live simulation of a transformer, a GPU cluster or an RL loop in a note, and add the review cards of a lesson.

![A live KV cache lab in an Obsidian note](https://raw.githubusercontent.com/loruorg/cogore-obsidian/main/store/lab.png)

[Cogore](https://cogore.com) is a free, open source study system for AI and systems engineers, with interactive
labs, lessons and review cards. You need no account.

## Labs

Run **Cogore: Insert a live lab** and choose one, or write its ID in a code block:

````markdown
```cogore
kv-pages
```
````

The block also takes the link of a lab. A link that you copied from the share button of a lab keeps your settings:

````markdown
```cogore
https://cogore.com/labs/kv-pages
```
````

The lab runs in the note, in the editor and in reading view. It needs a connection.

## Cards

Run **Cogore: Insert the cards of a lesson** and choose one. The plugin adds the questions and the answers to your
note, in the format of the Spaced Repetition plugin and with the tag `#flashcards/cogore`. Formulas stay LaTeX.

## Network use

The plugin reads the lists of labs, lessons and cards from cogore.com, and shows each lab in a frame from
cogore.com. It sends nothing from your vault and has no telemetry.

## Install

Download `main.js`, `manifest.json` and `styles.css` from the
[latest release](https://github.com/loruorg/cogore-obsidian/releases/latest) into `.obsidian/plugins/cogore` of your
vault. Then turn on **Cogore** under **Settings**, **Community plugins**.

## Develop

```sh
npm install
npm run lint
npm run build
npm test
xvfb-run -a node test/obsidian/run.mjs /path/to/obsidian
```

[The guide](https://cogore.com/guides/live-labs-in-obsidian) has each step. Questions go to
[Discord](https://discord.gg/K24QTg5nsn) or the [issues](https://github.com/loruorg/cogore-obsidian/issues).

## Star History

<a href="https://gitdebt.com/loruorg/cogore-obsidian?ref=readme">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.gitdebt.com/api/repos/loruorg/cogore-obsidian/chart.svg?theme=dark&animate=1" />
    <img alt="Cumulative GitHub stars for loruorg/cogore-obsidian over time" src="https://api.gitdebt.com/api/repos/loruorg/cogore-obsidian/chart.svg?theme=light&animate=1" />
  </picture>
</a>

## Contributors

<a href="https://gitdebt.com/loruorg/cogore-obsidian?ref=readme">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.gitdebt.com/api/repos/loruorg/cogore-obsidian/stats/contributors.svg?theme=dark&animate=1" />
    <img alt="Everyone who has landed commits in loruorg/cogore-obsidian, ranked by commit count" src="https://api.gitdebt.com/api/repos/loruorg/cogore-obsidian/stats/contributors.svg?theme=light&animate=1" />
  </picture>
</a>

## License

MIT
