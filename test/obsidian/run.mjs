/**
 * Runs the plugin in a real Obsidian against cogore.com.
 *
 *   xvfb-run -a node test/obsidian/run.mjs OBSIDIAN_PROGRAM [SCREENSHOT_FOLDER]
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const [program, shots] = process.argv.slice(2);
if (!program) throw new Error("Give the path of the Obsidian program.");
const root = fileURLToPath(new URL("../..", import.meta.url));
const work = await mkdtemp(join(tmpdir(), "obsidian-"));
const vault = join(work, "Notes");
const plugin = join(vault, ".obsidian/plugins/cogore");
await mkdir(plugin, { recursive: true });
for (const file of ["main.js", "manifest.json", "styles.css"]) await cp(join(root, file), join(plugin, file));
await writeFile(join(vault, ".obsidian/community-plugins.json"), '["cogore"]');
await writeFile(
  join(vault, "Paged KV cache.md"),
  "Requests with the same prompt can share the pages of that prompt.\n\n```cogore\nkv-pages\n```\n",
);
await writeFile(join(vault, "Wrong.md"), "The cursor starts in this line.\n\n```cogore\nno-such-lab\n```\n\n```cogore\nhttps://example.com\n```\n");
await writeFile(join(vault, "Empty.md"), "");
await mkdir(join(work, "config/obsidian"), { recursive: true });
await writeFile(
  join(work, "config/obsidian/obsidian.json"),
  JSON.stringify({ vaults: { test: { path: vault, ts: Date.now(), open: true } }, updateDisabled: true }),
);

const port = 9334;
const obsidian = spawn(
  program,
  ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, "config/obsidian")}`],
  { env: { ...process.env, XDG_CONFIG_HOME: join(work, "config") }, stdio: "ignore", detached: true },
);

try {
  const page = await connect();
  page.setDefaultTimeout(30_000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  const failed = [];
  page.on("requestfailed", (request) => failed.push(`${request.url()} ${request.failure()?.errorText}`));
  page.on("console", (message) => message.type() === "error" && failed.push(message.text()));
  await page.getByRole("button", { name: /trust author/i }).click();
  await page.waitForFunction(() => "cogore" in window.app.plugins.plugins);
  await page.keyboard.press("Escape");
  await page.evaluate(() => document.querySelectorAll(".modal-close-button").forEach((button) => button.click()));
  await page.evaluate(() => {
    window.require("electron").remote.getCurrentWindow().setBounds({ x: 0, y: 0, width: 1200, height: 800 });
    window.app.changeTheme("moonstone");
  });
  const open = (name) => page.evaluate((path) => window.app.workspace.openLinkText(path, "", false), name);
  const text = () => page.evaluate(() => window.app.workspace.activeEditor?.editor?.getValue() ?? "");

  // A block shows the live lab at its own height.
  await open("Paged KV cache");
  const frame = page.locator("iframe.cogore-lab");
  await frame.waitFor();
  const lab = page.frameLocator("iframe.cogore-lab");
  await lab
    .locator("[data-lab][data-live]")
    .waitFor({ timeout: 60_000 })
    .catch(async (error) => {
      if (shots) await shot(page, "failure");
      throw new Error(`The lab did not start: ${failed.join(" | ")}`, { cause: error });
    });
  await page.waitForFunction(() => Number(document.querySelector("iframe.cogore-lab")?.height) > 300);
  const { inner, outer } = await lab.locator("html").evaluate((element) => ({
    inner: element.scrollHeight,
    outer: element.clientHeight,
  }));
  assert.ok(inner <= outer + 2, `the lab is cut: ${inner} > ${outer}`);
  if (shots) await shot(page, "lab");

  await open("Wrong");
  await page.getByText("Cogore has no lab with the ID no-such-lab.").waitFor();
  await page.getByText("Write the ID or the link of a Cogore lab in this block.").waitFor();

  // Both commands put text at the cursor.
  await open("Empty");
  const choose = async (command, query) => {
    await page.evaluate((id) => window.app.commands.executeCommandById(id), command);
    await page.locator(".prompt-input").fill(query);
    await page.locator(".suggestion-item").first().waitFor();
    if (shots) await shot(page, command.replace(":", "-"));
    await page.keyboard.press("Enter");
  };
  await choose("cogore:insert-lab", "all reduce");
  await until(async () => (await text()).includes("```cogore\nring-all-reduce\n```"));
  await choose("cogore:insert-cards", "Entropy and KL");
  await until(async () => (await text()).includes("#flashcards/cogore"));
  const cards = await text();
  assert.ok((cards.match(/^\?$/gm) ?? []).length >= 5, cards);
  assert.match(cards, /\[Lesson on Cogore\]\(https:\/\/cogore\.com\/lessons\/entropy-and-kl\)/);

  assert.deepEqual(errors, []);
  console.log("ok: the lab runs, both commands insert, and wrong blocks say why");
} finally {
  try {
    process.kill(-obsidian.pid, "SIGKILL");
  } catch {}
  await sleep(500);
  await rm(work, { recursive: true, force: true });
}
process.exit();

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
      for (let j = 0; j < 40; j++) {
        const page = browser.contexts()[0]?.pages().find((p) => p.url().startsWith("app://obsidian.md"));
        if (page) return page;
        await sleep(250);
      }
    } catch {
      await sleep(500);
    }
  }
  throw new Error("Obsidian did not start.");
}

async function until(find) {
  for (let i = 0; i < 60; i++) {
    if (await find()) return;
    await sleep(250);
  }
  throw new Error("The text did not appear.");
}

async function shot(page, name) {
  await mkdir(shots, { recursive: true });
  await sleep(1200);
  await page.screenshot({ path: join(shots, `${name}.png`) });
}
