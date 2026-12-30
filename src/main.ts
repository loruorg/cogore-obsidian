import {
  type App,
  type Editor,
  FuzzySuggestModal,
  MarkdownRenderChild,
  Notice,
  Plugin,
} from "obsidian";
import { cardsText, type Lesson } from "./cards.ts";
import { readCards, readLabs, readLessons } from "./data.ts";
import { blockFor, frameHeight, frameUrl, type Lab, type Placed, readBlock, site } from "./labs.ts";

class Picker<T> extends FuzzySuggestModal<T> {
  constructor(
    app: App,
    private readonly items: T[],
    private readonly text: (item: T) => string,
    private readonly choose: (item: T) => void,
    placeholder: string,
  ) {
    super(app);
    this.setPlaceholder(placeholder);
  }
  getItems = () => this.items;
  getItemText = (item: T) => this.text(item);
  onChooseItem = (item: T) => this.choose(item);
}

/** One live lab in a note. */
class LabFrame extends MarkdownRenderChild {
  constructor(
    element: HTMLElement,
    private readonly placed: Placed,
  ) {
    super(element);
  }

  onload() {
    const frame = this.containerEl.createEl("iframe", {
      cls: "cogore-lab",
      attr: {
        src: frameUrl(this.placed),
        title: `Cogore lab: ${this.placed.id}`,
        loading: "lazy",
        height: "640",
      },
    });
    void readLabs().then(
      (labs) => {
        const lab = labs.find(({ id }) => id === this.placed.id);
        if (!lab) {
          this.containerEl.empty();
          this.containerEl.createEl("p", {
            text: `Cogore has no lab with the ID ${this.placed.id}.`,
          });
          return;
        }
        frame.title = lab.title;
        const resize = new ResizeObserver(([entry]) => {
          if (entry) frame.height = String(frameHeight(entry.contentRect.width, lab.height));
        });
        resize.observe(this.containerEl);
        this.register(() => resize.disconnect());
      },
      () => {
        // Without the list, the lab still runs, at the height that it starts with.
      },
    );
  }
}

export default class CogorePlugin extends Plugin {
  onload() {
    this.registerMarkdownCodeBlockProcessor("cogore", (source, element, context) => {
      const placed = readBlock(source);
      if (placed) context.addChild(new LabFrame(element, placed));
      else element.createEl("p", { text: "Write the ID or the link of a Cogore lab in this block." });
    });
    this.addCommand({
      id: "insert-lab",
      name: "Insert a live lab",
      editorCallback: (editor) => void this.insertLab(editor),
    });
    this.addCommand({
      id: "insert-cards",
      name: "Insert the cards of a lesson",
      editorCallback: (editor) => void this.insertCards(editor),
    });
  }

  private async insertLab(editor: Editor) {
    await attempt(async () => {
      const labs = await readLabs();
      new Picker<Lab>(
        this.app,
        labs,
        // The ID has the usual name of the idea, such as "ring all reduce".
        ({ id, title, goal }) => `${title} (${id.replaceAll("-", " ")}): ${goal}`,
        ({ id }) => insert(editor, blockFor(id)),
        "Choose a lab",
      ).open();
    });
  }

  private async insertCards(editor: Editor) {
    await attempt(async () => {
      const lessons = await readLessons();
      new Picker<Lesson>(
        this.app,
        lessons,
        ({ title }) => title,
        (lesson) =>
          void attempt(async () => insert(editor, cardsText(lesson, await readCards(lesson), site))),
        "Choose a lesson",
      ).open();
    });
  }
}

/** Puts a block on its own lines at the cursor. */
function insert(editor: Editor, text: string) {
  const { ch } = editor.getCursor();
  editor.replaceSelection(`${ch ? "\n\n" : ""}${text}`);
}

async function attempt(action: () => Promise<void>) {
  try {
    await action();
  } catch (error) {
    new Notice(error instanceof Error ? error.message : String(error));
  }
}
