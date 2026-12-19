import { EventEmitter } from "node:events";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

export class DirScanner extends EventEmitter {
  async scan(root) {
    const absolutePath = path.resolve(root);

    this.emit("start", absolutePath);
    try {
      const entries = await readdir(absolutePath, {
        recursive: true,
        withFileTypes: true,
      });

      let files = 0;
      let folders = 0;
      let totalBytes = 0;

      const byExtension = Object.create(null);
      const largest = [];
      for (const entry of entries) {
        const fullPath = path.join(entry.parentPath, entry.name);
        const relativePath = path.relative(absolutePath, fullPath);
        if (entry.isDirectory()) {
          folders++;
          this.emit("folder", relativePath);
        } else if (entry.isFile()) {
          files++;
          const stats = await stat(fullPath);
          const ext = path.extname(entry.name).toLowerCase() || "(none)";
          totalBytes += stats.size;
          byExtension[ext] = (byExtension[ext] || 0) + stats.size;

          largest.push({
            path: relativePath,
            size: stats.size,
          });

          this.emit("file", {
            path: relativePath,
            size: stats.size,
            ext,
          });
        }
      }
      largest.sort((a, b) => b.size - a.size);

      const summary = {
        root: absolutePath,
        files,
        folders,
        totalBytes,
        byExtension,
        largest,
      };

      this.emit("done", summary);
    } catch (err) {
      this.emit("error", err);
    }
  }
}
