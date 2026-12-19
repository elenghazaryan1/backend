import os, { platform, release } from "node:os";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

let values;
let hasError = false;
try {
  ({ values } = parseArgs({
    options: {
      json: {
        type: "boolean",
        short: "j",
      },
      save: {
        type: "boolean",
        short: "s",
      },
      help: {
        type: "boolean",
        short: "h",
      },
    },
  }));
} catch (err) {
  console.error(`Error: ${err.message}`);
  console.error('Run "node sysinfo.js --help" for usage.');
  process.exitCode = 1;
  hasError = true;
}
if (!hasError) {
  if (values.help) {
    console.log("Usage: node sysinfo.js [--json] [--save] [--help]");
    process.exitCode = 0;
  } else {
    const systemInfo = {
      os: os.type(),
      release: os.release(),
      platform: os.platform(),
      architecture: os.arch(),
      cpu: os.cpus()[0]?.model,
      cores: os.availableParallelism(),
      freeMemory: Math.round(os.freemem() / 1024 / 1024),
      totalMemory: Math.round(os.totalmem() / 1024 / 1024),
      uptime: (os.uptime() / 3600).toFixed(1),
    };

    const processInfo = {
      nodeVersion: process.version,
      v8Version: process.versions.v8,
      pid: process.pid,
      heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
    };

    const report = {
      createdAt: new Date().toISOString(),
      system: systemInfo,
      process: processInfo,
    };

    if (values.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log("=== System ===");
      console.log(
        `OS: ${systemInfo.os} ${systemInfo.release} (${systemInfo.platform}, ${systemInfo.architecture})`,
      );
      console.log(`CPU: ${systemInfo.cpu} x ${systemInfo.cores}`);
      console.log(
        `Memory: ${systemInfo.freeMemory} MB free of ${systemInfo.totalMemory} MB`,
      );
      console.log(`Uptime: ${systemInfo.uptime} h`);

      console.log("=== Process ===");
      console.log(
        `Node: ${processInfo.nodeVersion} (V8 ${processInfo.v8Version})`,
      );
      console.log(`PID: ${processInfo.pid}`);
      console.log(
        `Memory: heap ${processInfo.heapUsed} MB, rss ${processInfo.rss} MB`,
      );
    }

    if (values.save) {
      const timestamp = Date.now();

      const reportsDir = path.join(import.meta.dirname, "reports");

      const filePath = path.join(reportsDir, `report-${timestamp}.json`);

      await mkdir(reportsDir, { recursive: true });

      await writeFile(filePath, JSON.stringify(report, null, 2));

      console.log(`Saved: ${path.relative(process.cwd(), filePath)}`);
    }
  }
}
