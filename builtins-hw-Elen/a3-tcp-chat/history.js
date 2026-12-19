import { appendFile, readFile, mkdir } from "node:fs/promises";
import path from "node:path";

const dataDir = path.join(import.meta.dirname, "data");
const historyPath = path.join(import.meta.dirname, "history.log");

export async function appendMessage(message) {
  await mkdir(dataDir, { recursive: true });
  await appendFile(historyPath, message + "\n", "utf-8");
}

export async function getLastMessages(count = 20) {
  try {
    const content = await readFile(historyPath, "utf-8");
    const messages = content.trim().split("\n");

    return messages.slice(-count);
  } catch (err) {
    if (err.code === "ENOENT") return [];

    throw err;
  }
}
