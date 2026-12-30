/** What a `cogore` code block names. This file needs no Obsidian, so Node can test it. */
export const site = "https://cogore.com";

export interface Lab {
  id: string;
  title: string;
  goal: string;
  /** The height that the lab reserves, in pixels, at 390 and at 720 pixels wide. */
  height: [phone: number, wide: number];
}

export interface Placed {
  id: string;
  /** The settings of a shared link, with its `#`, or empty. */
  settings: string;
}

/** Reads a lab ID or the link of a lab, also one with settings. */
export function readBlock(source: string): Placed | undefined {
  const text = source.trim();
  const match =
    /^(?:https:\/\/cogore\.com\/(?:embed\/)?labs\/)?([a-z0-9]+(?:-[a-z0-9]+)*)\/?(#v1:[\w-]{1,2000})?$/.exec(text);
  return match?.[1] ? { id: match[1], settings: match[2] ?? "" } : undefined;
}

export const frameUrl = ({ id, settings }: Placed) => `${site}/embed/labs/${id}${settings}`;

/** The goal above the lab and the link below it need 136 pixels. */
export const frameHeight = (width: number, [phone, wide]: Lab["height"]) =>
  136 + (width < 640 ? phone : wide);

export const blockFor = (id: string) => `\`\`\`cogore\n${id}\n\`\`\`\n`;
