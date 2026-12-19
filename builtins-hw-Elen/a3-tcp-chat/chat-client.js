import net from "node:net";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    host: {
      type: "string",
      default: "localhost",
    },
    port: {
      type: "string",
      default: "4000",
    },
  },
});

const HOST = values.host;
const PORT = Number(values.port);

const socket = net.createConnection(
  {
    host: HOST,
    port: PORT,
  },
  () => {
    console.log(`Connected to chat server at ${HOST}:${PORT}`);
  },
);

socket.on("data", (data) => {
  process.stdout.write(data.toString());
});

socket.on("error", (err) => {
  console.error(`Connection error: ${err.message}`);
  process.exitCode = 1;
});

socket.on("close", () => {
  console.log("\nDisconnected from server.");
});

process.stdin.pipe(socket);
