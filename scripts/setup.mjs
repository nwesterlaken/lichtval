#!/usr/bin/env node
/**
 * Sets up a new Lichtval site in a few questions:
 *
 *   npm run setup
 *
 * Writes lichtval.config.json and the site name, can remove the demo content,
 * and suggests a strong password for the admin. Safe to run again.
 */

import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONFIG = path.join(ROOT, "lichtval.config.json");
const SETTINGS = path.join(ROOT, "content/_data/settings.json");
const ORDER = path.join(ROOT, "content/_data/order.json");
const DEMO = ["morning-light-2025", "harbour-2024", "shadows-2023"];

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");

function git(...args) {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

/** owner/name from the git remote, e.g. git@github.com:me/site.git */
function repoFromRemote() {
  const match = git("remote", "get-url", "origin").match(/[:/]([^/:]+)\/([^/]+?)(?:\.git)?\/?$/);
  return match ? { owner: match[1], name: match[2] } : null;
}

const config = readJson(CONFIG);
const settings = readJson(SETTINGS);
// Lines are read one by one, so answers can also be piped in (e.g. in a script).
const rl = readline.createInterface({ input: process.stdin, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
const ask = async (question, fallback) => {
  process.stdout.write(`${question}${fallback ? ` [${fallback}]` : ""}: `);
  const { value, done } = await lines.next();
  if (!process.stdin.isTTY) process.stdout.write(`${done ? "" : value}\n`);
  const answer = done ? "" : value.trim();
  if (done && !fallback) throw new Error("No answer given");
  return answer || fallback || "";
};

console.log("\nLichtval setup. Press Enter to keep the value in [brackets].\n");

const name = await ask("Name of the site (your name, or your studio's)", settings.site_title);
const url = (await ask("Address of the site", config.url !== "https://example.com" ? config.url : "https://www.example.com")).replace(/\/$/, "");
let language = "";
while (!["en", "nl"].includes(language)) language = (await ask("Language, en or nl", config.language || "en")).toLowerCase();

const detected = repoFromRemote();
const defaultRepo = detected ? `${detected.owner}/${detected.name}` : `${config.repo.owner}/${config.repo.name}`;
let repo = "";
while (!/^[^/\s]+\/[^/\s]+$/.test(repo)) repo = await ask("GitHub repository of this site, as owner/name", defaultRepo);
const branch = await ask("Branch the site is built from", git("branch", "--show-current") || config.repo.branch || "main");

const hasDemo = DEMO.some((slug) => fs.existsSync(path.join(ROOT, "content/series", `${slug}.md`)));
const removeDemo = hasDemo && /^y/i.test(await ask("Remove the demo series and text? y/n", "y"));
rl.close();

// --- Write ---

const [owner, repoName] = repo.split("/");
writeJson(CONFIG, { ...config, url, language, repo: { owner, name: repoName, branch } });
writeJson(SETTINGS, { ...settings, site_title: name, footer_text: name });

if (removeDemo) {
  for (const slug of DEMO) {
    fs.rmSync(path.join(ROOT, "content/series", `${slug}.md`), { force: true });
    fs.rmSync(path.join(ROOT, "content/images", slug), { recursive: true, force: true });
  }
  const order = readJson(ORDER);
  writeJson(ORDER, { series: (order.series || []).filter((s) => !DEMO.includes(s)) });
  const about =
    language === "nl"
      ? "---\ntitle: Over mij\nnav_order: 1\n---\nSchrijf hier iets over jezelf en je werk. Je past deze tekst aan in de beheeromgeving, onder **Pagina's**.\n"
      : "---\ntitle: About\nnav_order: 1\n---\nWrite something about yourself and your work here. You can change this text in the admin, under **Pages**.\n";
  fs.writeFileSync(path.join(ROOT, "content/pages/about.md"), about);
}

const password = randomBytes(18).toString("base64url");

console.log(`
Done. Written: lichtval.config.json, content/_data/settings.json${removeDemo ? ", demo content removed" : ""}.

Next:
  1. Look at it on your computer:   npm start               (the site, http://localhost:8080)
                                    cd admin && npm install && npm run dev   (the admin, http://localhost:4321)
  2. Save it:                       git add -A && git commit -m "Set up my site" && git push
  3. Put it online:                 see docs/setup.md

A strong password you can use for the admin (ADMIN_PASSWORD):
  ${password}
`);
