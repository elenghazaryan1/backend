import { EventEmitter } from "node:events";

export class ChatRoom extends EventEmitter {
  constructor() {
    super();
    this.users = new Map();
    this.messagesSent = 0;
  }

  join(socket, name) {
    this.users.set(socket, name);
    this.emit("join", name);
  }

  leave(socket) {
    const name = this.users.get(socket);

    if (!name) return;

    this.users.delete(socket);
    this.emit("leave", name);
  }

  rename(socket, newName) {
    const oldName = this.users.get(socket);
    if (!oldName) return false;

    this.users.set(socket, newName);
    this.emit("rename", oldName, newName);

    return true;
  }

  broadcast(sender, message) {
    for (const socket of this.users.keys()) {
      if (socket !== sender) {
        socket.write(message + "\n");
      }
    }
  }

  say(socket, text) {
    const name = this.users.get(socket);

    if (!name) return;

    this.messagesSent++;

    const message = `${name}: ${text}`;
    this.emit("message", {
      name,
      text,
    });

    this.broadcast(socket, message);
  }

  whisper(sender, targetName, text) {
    const senderName = this.users.get(sender);

    if (!senderName) return false;

    for (const [socket, name] of this.users) {
      if (name.toLowerCase() === targetName.toLowerCase) {
        socket.write(`(private) ${senderName}: ${text}\n`);

        this.emit("private", {
          from: senderName,
          to: name,
          text,
        });

        return name;
      }
    }

    return false;
  }

  names() {
    return [...this.users.values()];
  }
}
