import assert from "node:assert/strict";
import { test } from "node:test";
import { cardsText } from "../../src/cards.ts";
import { frameHeight, frameUrl, readBlock } from "../../src/labs.ts";

test("a block takes an ID or a link, also with settings", () => {
  assert.deepEqual(readBlock("kv-pages\n"), { id: "kv-pages", settings: "" });
  assert.deepEqual(readBlock("https://cogore.com/labs/kv-pages"), { id: "kv-pages", settings: "" });
  const shared = readBlock("https://cogore.com/embed/labs/kv-pages#v1:WyJrdiJd");
  assert.equal(shared && frameUrl(shared), "https://cogore.com/embed/labs/kv-pages#v1:WyJrdiJd");
});

test("a block refuses other addresses", () => {
  for (const text of ["", "https://example.com/labs/kv-pages", "../kv-pages", "kv-pages\nx", "kv pages"])
    assert.equal(readBlock(text), undefined);
});

test("the frame is as high as the lab at its width", () => {
  assert.equal(frameHeight(390, [600, 400]), 740);
  assert.equal(frameHeight(700, [600, 400]), 540);
});

test("cards have the question, a line with ? and the answer, with no empty line inside", () => {
  const text = cardsText(
    { id: "logs", title: "Logs", track: "math" },
    [
      { source: { front: "What is $\\ln e$?\n\nThink.", back: "$1$" } },
      { source: { front: "A gap […]", back: "A gap filled", why: "Because." } },
    ],
    "https://cogore.com",
  );
  assert.match(text, /^## Logs\n\n#flashcards\/cogore\n\nWhat is \$\\ln e\$\?\nThink\.\n\?\n\$1\$\n\nA gap/);
  assert.match(text, /A gap filled\nBecause\.\n\n\[Lesson on Cogore\]\(https:\/\/cogore\.com\/lessons\/logs\)\n$/);
});
