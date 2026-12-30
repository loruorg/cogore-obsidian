/** The review cards of a lesson as Markdown. This file needs no Obsidian, so Node can test it. */
export interface Lesson {
  id: string;
  title: string;
  track: string;
}

export interface Card {
  source: { front: string; back: string; why?: string };
}

const oneBlock = (text: string) => text.trim().replace(/\n{2,}/g, "\n");

/** Question, a line with `?`, answer: the format that the Spaced Repetition plugin reads. */
export function cardsText({ id, title }: Lesson, cards: readonly Card[], site: string): string {
  const items = cards.map(({ source: { front, back, why } }) =>
    [oneBlock(front), "?", oneBlock(back), ...(why ? [oneBlock(why)] : [])].join("\n"),
  );
  return `## ${title}\n\n#flashcards/cogore\n\n${items.join("\n\n")}\n\n[Lesson on Cogore](${site}/lessons/${id})\n`;
}
