import path from "node:path";
import { readdir, stat, mkdir, rename, writeFile } from "node:fs/promises";

const inboxPath = path.join(import.meta.dirname, "inbox");
const reportPath = path.join(import.meta.dirname, "report.json");

const summary = {
  totalMoved: 0,
  categories: {
    images: 0,
    docs: 0,
    data: 0,
    other: 0,
  },
};

let entries;

try {
  entries = await readdir(inboxPath);
} catch (error) {
  if (error.code === "ENOENT") {
    console.log('inbox/ not found. Run "npm run seed" first.');
  } else {
    throw error;
  }
}

if (entries) {
  for (const entry of entries) {
    const sourcePath = path.join(inboxPath, entry);

    const info = await stat(sourcePath);

    if (!info.isFile()) continue;

    const extension = path.extname(entry).toLowerCase();

    let category;

    if (extension === ".jpg" || extension === ".png") {
      category = "images";
    } else if (extension === ".txt" || extension === ".pdf") {
      category = "docs";
    } else if (extension === ".json") {
      category = "data";
    } else {
      category = "other";
    }

    const categoryPath = path.join(import.meta.dirname, "inbox", category);

    await mkdir(categoryPath, { recursive: true });

    const destinationPath = path.join(categoryPath, entry);

    await rename(sourcePath, destinationPath);

    console.log(`${entry} -> ${category}/`);

    summary.totalMoved++;
    summary.categories[category]++;
  }

  console.log(summary);

  await writeFile(reportPath, JSON.stringify(summary, null, 2), "utf-8");
}
