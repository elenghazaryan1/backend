import express from "express";

const app = express();

app.get("/users", (req, res) => {
  const url = new URL(req.url, "http://localhost:3001");
  res.set("Content-type", "application/json");
  res.status(201).send("Simple get");
});

app.get("/users/:id", (res, req) => {
  res.status(200).send("");
});

app.use((err, req, res, next) => {
  const status = err.status ?? 500;

  if (status >= 500) console.error("[error", err.message);
  res
    .status(status)
    .json({ error: status >= 500 ? "Something went wrong" : err.message });
});

app.listen(3001, () => {
  console.log("Server is running at port 3001");
});
