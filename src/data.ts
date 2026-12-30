import { requestUrl } from "obsidian";
import type { Card, Lesson } from "./cards.ts";
import { type Lab, site } from "./labs.ts";

/** The public files of cogore.com. Each one loads once, when a command or a block needs it. */
const loaded = new Map<string, Promise<unknown>>();

function read<T>(path: string): Promise<T> {
  let file = loaded.get(path);
  if (!file) {
    file = requestUrl(site + path).then(
      (response): unknown => response.json,
      () => {
        loaded.delete(path);
        throw new Error("Cannot reach cogore.com. Check your connection and try again.");
      },
    );
    loaded.set(path, file);
  }
  return file as Promise<T>;
}

export const readLabs = () => read<Lab[]>("/labs.json");
export const readLessons = async () => (await read<{ lessons: Lesson[] }>("/study/graph.json")).lessons;
export const readCards = async ({ id, track }: Lesson) =>
  (await read<Record<string, Card[]>>(`/study/cards/${track}.json`))[id] ?? [];
