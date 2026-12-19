import net from "node:net";
import { parseArgs } from "node:util";
import path from "node:path";
import { ChatRoom } from "./chat-room.js";
import { appendMessage, getLastMessages } from "./history.js";

const { values } = parseArgs({
  options: {
    port: {
      type: "string",
      short: "p",
    },
  },
});

const PORT = Number(process.env.PORT || values.port || 4000);

const room = new ChatRoom();

room.on("join", (name) => {
  console.log(`${name} joined the chat`);
});

room.on("leave", (name) => {
  console.log(`${name} left the chat`);
});

room.on("rename", (oldName, newName) => {
  console.log(`${oldName} changed nickname to ${newName}`);
});

room.on("message", ({ name, text }) => {
  const line = `${name} : ${text}`;

  appendMessage(line).catch((err) => {
    console.log("Failed to save message:", err.message);
  });
});

room.on("private", ({ from, to, next }) => {
  console.log(`Private message: ${from} -> ${to}: ${text}`);
});

const server = net.createServer((socket) => {
  socket.write("Welcome to TCP chat!\n");
  socket.write("Enter your nicname: ");

  let buffer = "";
  let username = null;
  socket.on("data", (data) => {
    buffer += data.toString();

    let lines = buffer.split("\n");
    buffer = lines.pop();

    for (const line of lines) {
      const message = line.trim();

      if (!message) continue;

      if (!username) {
        const valid = /^[a-zA-Z0-9_]{2,16}$/.test(message);

        if (!valid) {
          socket.write(
            "Invalid nickname. Use 2-16 letters, numbers or underscores.\n",
          );
          continue;
        }
        const taken = room
          .names()
          .some((name) => name.toLowerCase() === message.toLowerCase());

        if (taken) {
          socket.write("Nickname already taken. Try another one: ");
          continue;
        }

        username = message;

        room.join(socket, username);

        socket.write(`Welcome, ${username}!\n`);

        room.broadcast(socket, `*** ${username} joined the chat ***`);

        getLastMessages(20).then((messages) => {
          for (const message of messages) {
            socket.write(message + "\n");
          }
        });
        continue;
      }
      if (message.startsWith("/")) {
        const [command, ...args] = message.split(" ");

        if (command === "/help") {
          socket.write("Commands: /help, /list, /msg, /nick, /stats, /quit\n");
        } else if (command === "/list") {
          socket.write(`Online users: ${room.names().join(", ")}\n`);
        } else if (command === "/msg") {
          const [targetName, ...textParts] = args;
          const text = textParts.join(" ");

          if (!targetName || !text) {
            socket.write("Usage: /msg <name> <text>\n");
            continue;
          }

          const target = room.whisper(socket, targetName, text);

          if (!target) {
            socket.write("User not found.\n");
          } else {
            socket.write(`(private) to ${target}: ${text}\n`);
          }
        } else if (command === "/nick") {
          const newName = args[0];

          if (!newName || !/^[a-zA-Z0-9_]{2,16}$/.test(newName)) {
            socket.write("Invalid nickname.\n");
            continue;
          }

          const taken = room
            .names()
            .some(
              (name) =>
                name.toLowerCase() === newName.toLowerCase() &&
                name.toLowerCase() !== username.toLowerCase(),
            );
          if (taken) {
            socket.write("Nickname already taken.\n");
            continue;
          }

          const oldName = username;

          room.rename(socket, newName);
          username = newName;

          socket.write(`Your nickname is now ${newName}.\n`);

          room.broadcast(
            socket,
            `*** ${oldName} is now known as ${newName} ***`,
          );
        } else if (command === "/stats") {
          socket.write(
            `Online users: ${room.users.size}\nMessages sent: ${room.messagesSent}\n`,
          );
        } else if (command === "/quit") {
          socket.end("Goodbye!\n");
        } else {
          socket.write("Unknown command. Type /help for commands.\n");
        }
      } else {
        room.say(socket, message);
      }
      console.log("Received:", message);
    }
  });
  socket.on("close", () => {
    if (username) {
      room.leave(socket);
      room.broadcast(socket, `*** ${username} left the chat ***`);
    }
  });

  socket.on("error", (err) => {
    console.error(`Socket error (${username || "unknown user"}):`, err.message);
  });
});

server.listen(PORT, () => {
  console.log(`Chat server is running on port ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${RORT} is already in use.`);
    process.exitCode = 1;
  } else {
    console.error("Server error:", err.message);
  }
});

function shutDown() {
  console.log("\nShutting down server...");

  for (const socket of room.users.keys()) {
    socket.end("Server is shutting down. Goodbye!\n");
  }

  server.close(() => {
    console.log("Server closed.");
  });
  const forceExit = setTimeout(() => {
    console.error("Forcing server shutdown...");
    process.exit(1);
  }, 3000);

  forceExit.unref();
}

process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
