import miniExpress from "../lib/mini-express.js";

import { logger } from "./middleware/logger.js";
import { responseTime } from "./middleware/response-time.js";
import { requireApiKey } from "./middleware/require-api-key.js";
import { rateLimit } from "./middleware/rate-limit.js";

const app = miniExpress();
app.use(logger);
app.use(responseTime);
app.use(miniExpress.json({ limit: 10 * 1024 }));

let notes = [{ id: 1, text: "Build my own Express" }];

let nextId = 2;

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/notes", (req, res) => {
  const { search } = req.query;

  if (!search) {
    return res.json(notes);
  }
  const filteredNotes = notes.filter((note) =>
    note.text.toLowerCase().includes(search.toLowerCase()),
  );

  res.json(filteredNotes);
});

app.get("/api/notes/:id", (req, res) => {
  const note = notes.find((note) => note.id === Number(req.params.id));

  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }

  res.json(note);
});

// GET /notes - Get all notes

// GET /notes/:id - Get one note

// POST /notes - Create a note

app.post(
  "/api/notes",
  rateLimit({ max: 5, windowMs: 10 * 1000 }),
  requireApiKey,
  (req, res) => {
    const { text } = req.body;

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        error: 'Field "text" is required',
      });
    }

    const newNote = {
      id: nextId++,
      text,
    };

    notes.push(newNote);

    res.status(201).json(newNote);
  },
);

// DELETE /notes/:id - Delete a note

app.delete("/api/notes/:id", requireApiKey, (req, res) => {
  const noteIndex = notes.findIndex(
    (note) => note.id === Number(req.params.id),
  );

  if (noteIndex === -1) {
    return res.status(404).json({ error: "Note not found" });
  }

  notes.splice(noteIndex, 1);

  res.status(204).end();
});

app.get("/boom", async (req, res) => {
  throw new Error("Database connection lost.");
});

app.use((err, req, res, next) => {
  console.error(err);

  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }

  res.status(500).json({
    error: "Something went wrong",
  });
});

app.listen(3000, () => {
  console.log("Notes API is running on http://localhost:3000");
});
