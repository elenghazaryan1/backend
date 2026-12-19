import { createServer } from "node:http";
import { getAll, getById, create, remove } from "./store";
import { notesEvents } from "./events";

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
  });

  res.end(JSON.stringify(data));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const pathname = url.pathname;

  if (req.method === "GET" && pathname === "/health") {
    return sendJson(res, 200, {
      status: "ok",
      uptime: process.uptime(),
    });
  }

  if (req.method === "GET" && pathname === "/notes") {
    const notes = await getAll();

    return sendJson(res, 200, notes);
  }

  let data;

  try {
    data = JSON.parse(body);
  } catch {
    return sendJson(res, 400, {
      error: "Body must be valid JSON",
    });
  }

  if (typeof data.text !== "string" || !data.text.trim()) {
    return sendJson(res, 400, {
      error: '"text" must be a non-empty string',
    });
  }
});
