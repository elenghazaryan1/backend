import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
const inbox = path.join(import.meta.dirname, "inbox");
const files = [
  "photo.jpg",
  "logo.png",
  "notes.txt",
  "report.pdf",
  "data.json",
  "song.mp3",
  "README",
];
await rm(inbox, { recursive: true, force: true });
await mkdir(inbox, { recursive: true });
for (const name of files) {
  await writeFile(path.join(inbox, name), `Sample content of ${name}\n`);
}
console.log(`Created ${files.length} files in ${inbox}`);
