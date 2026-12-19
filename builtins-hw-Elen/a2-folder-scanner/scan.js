import { DirScanner } from "./dir-scanner.js";
import { parseArgs } from "node:util";
import path from "node:path";
import { writeFile } from "node:fs/promises";

const { values, positionals } = parseArgs({
  options: {
    top: {
      type: "string",
      default: "3",
    },
    out: {
      type: "string",
    },
    verbose: {
      type: "boolean",
    },
  },
  allowPositionals: true,
});

const folder = positionals[0] || ".";

const scanner = new DirScanner();

scanner.on("start", (root) => {
  console.log(`Scanning: ${root}`);
});

scanner.on("folder", (folderPath) => {
  if (values.verbose) {
    console.log(`DIR ${folderPath}`);
  }
});

scanner.on("file", (file) => {
  if (values.verbose) {
    console.log(`FILE ${file.path} - ${file.size} bytes`);
  }
});

scanner.on("error", (err) => {
  console.error(`Folder not found: ${folder}`);
  console.log(err.message);
  process.exitCode = 1;
});

scanner.on("done", async (summary) => {
  console.log("\nScan completed!");
  console.log(`Files: ${summary.files}`);
  console.log(`Folders: ${summary.folders}`);
  console.log(`Total size: ${summary.totalBytes} bytes`);

  console.log("\nBy extension:");

  const extensions = Object.entries(summary.byExtension);

  extensions.sort((a, b) => b[1] - a[1]);

  for (const [ext, size] of extensions) {
    console.log(`${ext}: ${size} bytes`);
  }

  console.log("\nLargest files:");

  const topFiles = summary.largest.slice(0, Number(values.top));

  for (const file of topFiles) {
    console.log(`${file.path} - ${file.size} bytes`);
  }
  if (values.out) {
    const report = {
      ...summary,
      largest: summary.largest.slice(0, Number(values.top)),
    };
    await writeFile(
      path.resolve(values.out),
      JSON.stringify(report, null, 2),
      "utf-8",
    );

    console.log(`Report saved to ${values.out}`);
  }
});
async function main() {
  await scanner.scan(folder);
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
