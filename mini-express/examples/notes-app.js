import miniExpress from "../lib/mini-express.js";

const app = miniExpress();

app.use(miniExpress.json());

let notes = [
  { id: 1, title: "Learn Node.js", content: "Practice HTTP modules" },
  { id: 2, title: "Learn Express", content: "Build a mini framework" },
];

let nextId = 3;

// GET /notes - Get all notes
app.get("/notes", (req, res) => {
  res.json(notes);
});

// GET /notes/:id - Get one note
app.get("/notes/:id", (req, res) => {
  const note = notes.find((note) => note.id === Number(req.params.id));

  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }

  res.json(note);
});

// POST /notes - Create a note
app.post("/notes", (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({
      error: "Title and content are required",
    });
  }

  const newNote = {
    id: nextId++,
    title,
    content,
  };

  notes.push(newNote);

  res.status(201).json(newNote);
});

// PUT /notes/:id - Update a note
app.put("/notes/:id", (req, res) => {
  const note = notes.find((note) => note.id === Number(req.params.id));

  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }

  const { title, content } = req.body;

  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;

  res.json(note);
});

// DELETE /notes/:id - Delete a note
app.delete("/notes/:id", (req, res) => {
  const noteIndex = notes.findIndex(
    (note) => note.id === Number(req.params.id),
  );

  if (noteIndex === -1) {
    return res.status(404).json({ error: "Note not found" });
  }

  const deletedNote = notes.splice(noteIndex, 1)[0];

  res.json({
    message: "Note deleted successfully",
    note: deletedNote,
  });
});

app.listen(3000, () => {
  console.log("Notes API is running on http://localhost:3000");
});
