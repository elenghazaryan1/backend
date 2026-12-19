import { EventEmitter } from "node:events";

export const notesEvents = new EventEmitter();

notesEvents.on("created", (note) => {
  console.log(`[event] note #${note.id} created`);
});

notesEvents.on("deleted", (note) => {
  console.log(`[event] note #${note.id} deleted`);
});
