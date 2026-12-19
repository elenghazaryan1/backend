import { write } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const filePath = path.join(import.meta.dirname, "data", "notes.json");

export async function getAll() {
  try {
    const reading = await readFile(filePath, "utf-8");

    return JSON.parse(reading);
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function getById(id) {
  const notes = await getAll();

  const note = notes.find((note) => note.id === id);

  return note;
}

export async function create(text) {
  const notes = await getAll();

  const newId =
    notes.length === 0 ? 1 : Math.max(...notes.map((note) => note.id)) + 1;

  const newNote = {
    id: newId,
    text,
    createdAt: new Date().toISOString(),
  };

  notes.push(newNote);

  await writeFile(filePath, JSON.stringify(notes, null, 2));

  return newNote;
}

export async function remove(id) {
  const notes = await getAll();

  const noteToRemove = notes.find((note) => note.id === id);

  if (!noteToRemove) return false;

  const updatedNotes = notes.filter((note) => note.id !== id);

  await writeFile(filePath, JSON.stringify(updatedNotes, null, 2));
  return true;
}
