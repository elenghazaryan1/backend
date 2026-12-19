import { readFile } from "node:fs/promises";
import { join } from "node:path";

import greet from "./legacy-greet.cjs";

import { add, average, log, count } from "./utils/index.js";
import { read } from "node:fs";

const configPath = join(import.meta.dirname, "config.json");

const configContent = await readFile(configPath, "utf-8");
const config = JSON.parse(configContent);

log(`${config.appName} v${config.version} started`);
log(`add(2, 3) = ${add(2, 3)}`);
log(`average([80,90,100]) = ${average([80, 90, 100])}`);

log(greet("Ani"));
console.log("count: live binding", count);

const language = process.argv[2] || "en";
const supportedLanguages = ["en", "hy"];

if (supportedLanguages.includes(language)) {
  const translation = await import(`./i18n/${language}.js`);

  console.log(translation.default.welcome);
} else {
  console.log(`No translation for "${language}". Supported: en, hy`);
}
