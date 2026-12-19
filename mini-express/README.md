# Mini Express

A lightweight Express-like web framework built from scratch using Node.js built-in modules.

## Features

### Core (Levels 1–5)

- Application creation and HTTP server with `listen()`.
- Response helpers: `res.status()`, `res.set()`, `res.json()`, `res.send()`, and `res.end()`.
- Routing with route parameters and query strings.
- Middleware support with `app.use()` and `next()`.
- Error handling for synchronous errors, asynchronous errors, and `next(err)`.
- Built-in JSON body parser with configurable size limits.

### Part B — Notes API

- `GET /health` — health check.
- `GET /api/notes` — retrieve all notes.
- `GET /api/notes?search=word` — search notes.
- `GET /api/notes/:id` — retrieve a note by ID.
- `POST /api/notes` — create a note (API key required).
- `DELETE /api/notes/:id` — delete a note (API key required).
- `GET /boom` — test asynchronous error handling.

Additional middleware:

- Logger — logs request method, URL, status code, and duration.
- Response Time — adds the `X-Response-Time` header.
- API Key — protects routes using an API key.
- Rate Limiter — limits requests per IP address.

## Getting Started

### Installation

```bash
npm install
```

### Run the application

```bash
npm start
```

The Notes API runs at:

`http://localhost:3000`

### Run tests

```bash
npm test
```

Run core tests:

```bash
npm run test:core
```

Run bonus tests:

```bash
npm run test:bonus
```

## API Key

The default development API key is:

`dev-key`

Protected routes require this header:

`x-api-key: dev-key`

You can override the default key using the `API_KEY` environment variable.

## Request Lifecycle

When a request arrives, the framework processes it through the middleware and route stack in registration order.

1. The request enters the application.
2. Global middleware executes in order.
3. The framework matches the request method and URL against registered routes.
4. Route handlers execute.
5. `next()` moves execution to the next matching middleware or handler.
6. If an error occurs, it is passed to an error handler.
7. If no route matches, the framework returns a 404 response.

## Path Matching

The framework supports exact routes and dynamic route parameters.

For example:

`GET /api/notes/:id`

When the request URL is `/api/notes/5`, the framework matches the route and stores the parameter in:

`req.params.id`

The value is `"5"`.

Query parameters are available through `req.query`.

For example:

`GET /api/notes?search=node`

The search value can be accessed using `req.query.search`.

## Middleware and Error Handling

`next()` passes control to the next matching middleware or route handler.

Calling `next(err)` passes an error to the next error-handling middleware.

Synchronous errors and rejected promises from asynchronous handlers are also forwarded to error handling.

Error-handling middleware has four parameters:

```js
app.use((err, req, res, next) => {
  res.status(500).json({
    error: "Something went wrong",
  });
});
```

## What I Learned

1. **How does the request lifecycle work?**

   A request moves through middleware and matching route handlers in the order they were registered. Each middleware can process the request, send a response, or call `next()` to continue.

2. **How does path matching work?**

   The framework compares the HTTP method and URL path with registered routes. Dynamic segments such as `:id` are extracted and stored in `req.params`.

3. **Why is `next()` important?**

   `next()` allows middleware and route handlers to pass control to the next layer. `next(err)` forwards errors to error handlers instead of continuing normal execution.

4. **What surprised me most?**

   Building a small Express-like framework showed me how much work happens behind simple Express methods. Middleware execution, route matching, response handling, and asynchronous error handling all need to work together correctly.

## Technologies

- Node.js
- JavaScript (ES Modules)
- `node:http`
- Node.js built-in modules
- Node.js Test Runner
