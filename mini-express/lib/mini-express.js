// lib/mini-express.js: YOUR framework. Only node: built-in modules are allowed.
import http from "node:http";
import path from "node:path";
import fs from "node:fs/promises";

const methods = ["get", "post", "put", "patch", "delete"];
function createRouter() {
  const router = miniExpress();

  router.isRouter = true;

  return router;
}
export default function miniExpress() {
  const stack = [];

  // TODO Level 2-4: keep a list ("stack") of middleware and routes here
  function matchPath(pattern, pathname, exact) {
    const patternParts = pattern.split("/").filter(Boolean);
    const pathParts = pathname.split("/").filter(Boolean);

    if (exact && pathParts.length !== patternParts.length) return null;

    if (!exact && pathParts.length < patternParts.length) return null;

    const params = {};

    for (let i = 0; i < patternParts.length; ++i) {
      if (patternParts[i].startsWith(":")) {
        params[patternParts[i].slice(1)] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }
    return params;
  }

  function app(req, res) {
    // TODO Level 1: add helpers to req and res (req.path, req.query, res.status, res.json...)
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };

    res.json = (data) => {
      const body = JSON.stringify(data);
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Content-length", Buffer.byteLength(body));
      res.end(body);
    };

    res.send = (body) => {
      if (body === undefined || body === null) return res.end();
      if (typeof body === "object" && !Buffer.isBuffer(body)) {
        return res.json(body);
      }

      if (!res.hasHeader("Content-type")) {
        const type = Buffer.isBuffer(body)
          ? "application/octet-stream"
          : "text/html, charset-utf-8";

        res.setHeader("Content-type", type);
      }
      res.setHeader("Content-length", Buffer.byteLength(body));
      res.end(body);
    };

    res.set = (name, value) => {
      res.setHeader(name, value);
      return res;
    };

    res.redirect = (url, status = 302) => {
      if (typeof url === "number") {
        [url, status] = [status, url];
      }

      res.statusCode = status;
      res.setHeader("Location", url);
      res.end();
    };

    const url = new URL(req.url, "http://localhost");

    req.path = url.pathname;

    req.originalUrl = req.url;

    req.params = {};

    req.query = {};

    for (const [key, value] of url.searchParams) {
      if (req.query[key] === undefined) {
        req.query[key] = value;
      } else {
        req.query[key] = [].concat(req.query[key], value);
      }
    }

    let index = 0; //each request has its own position in stack

    function next(err) {
      while (index < stack.length) {
        const layer = stack[index++];

        if (layer.method && layer.method !== req.method) continue;

        const params = matchPath(layer.path, req.path, layer.exact);
        if (params === null) continue;

        req.params = params;

        const isErrorHandler = layer.handler.length === 4;

        if (err && !isErrorHandler) continue;
        if (!err && isErrorHandler) continue;

        try {
          const result = err
            ? layer.handler(err, req, res, next)
            : layer.handler(req, res, next);

          if (result && typeof result.then === "function") {
            result.catch(next);
          }

          return;
        } catch (error) {
          return next(error);
        }
      }
      if (err && !res.writableEnded) {
        console.error(err);

        if (err.status && err.status < 500) {
          res.status(err.status).json({
            error: err.message,
          });
        } else {
          res.status(500).json({
            error: "Internal Server Error",
          });
        }

        return;
      }
      if (!err && !res.writableEnded) {
        res.status(404).json({
          error: `Cannot ${req.method} ${req.path}`,
        });
      }
      return;
    }

    next();

    // TODO Level 3: run the stack in order with next()
  }

  app.use = (pathOrHandler, ...handlers) => {
    let path = "/";

    if (typeof pathOrHandler === "string") {
      path = pathOrHandler;
    } else {
      handlers.unshift(pathOrHandler);
    }

    for (const handler of handlers) {
      if (handler.isRouter) {
        for (const layer of handler._stack) {
          const mountPath = path === "/" ? "" : path;
          const routerPath = layer.path === "/" ? "" : layer.path;
          const fullPath = mountPath + routerPath || "/";

          stack.push({
            method: layer.method,
            path: fullPath,
            exact: layer.exact,
            handler: (req, res, next) => {
              const originalPath = req.path;
              req.path = originalPath.slice(mountPath.length) || "/";

              return layer.handler(req, res, (err) => {
                req.path = originalPath;
                next(err);
              });
            },
          });
        }
      } else {
        stack.push({
          method: null,
          path,
          exact: false,
          handler,
        });
      }
    }

    return app;
  };
  for (const method of methods) {
    app[method] = (path, ...handlers) => {
      for (const handler of handlers) {
        stack.push({
          method: method.toUpperCase(),
          path,
          exact: true,
          handler,
        });
      }

      return app;
    };
  }

  app.listen = (...args) => http.createServer(app).listen(...args);

  app._stack = stack;

  return app;
}

miniExpress.Router = createRouter;

// TODO Level 5: built-in JSON body parser
miniExpress.json = (options = {}) => {
  return async (req, res, next) => {
    const contentType = req.headers["content-type"] || "";

    if (!contentType.includes("application/json")) {
      return next();
    }
    const limit = options.limit ?? 100 * 1024;
    const chunks = [];
    let size = 0;
    try {
      for await (const chunk of req) {
        size += chunk.length;

        if (size > limit) {
          const error = new Error("Body too large");
          error.status = 413;
          return next(error);
        }

        chunks.push(chunk);
      }
    } catch (error) {
      return next(error);
    }
    try {
      const rawBody = Buffer.concat(chunks).toString("utf8");

      req.body = rawBody ? JSON.parse(rawBody) : {};

      next();
    } catch {
      const error = new Error("Invalid JSON");
      error.status = 400;
      next(error);
    }
  };
};
miniExpress.static = (root) => {
  const absoluteRoot = path.resolve(root);

  return async (req, res, next) => {
    let filePath;

    try {
      const requestedPath = decodeURIComponent(req.path);

      const relativePath =
        requestedPath === "/" ? "index.html" : requestedPath.slice(1);

      filePath = path.resolve(absoluteRoot, relativePath);

      if (
        filePath !== absoluteRoot &&
        !filePath.startsWith(absoluteRoot + path.sep)
      ) {
        return next();
      }
      const extension = path.extname(filePath).toLowerCase();

      const contentTypes = {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf8",
        ".json": "application/json; chharset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".txt": "text/plain; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".jpg": "image/jpg",
        ".jpeg": "image/jpeg",
      };

      res.setHeader(
        "Content-Type",
        contentTypes[extension] || "application/octet-stream",
      );

      try {
        const content = await fs.readFile(filePath);

        res.send(content);
      } catch (err) {
        if (err.code === "ENOENT" || err.code === "EISDIR") {
          return next();
        }

        next(err);
      }
    } catch {
      return next();
    }
  };
};
