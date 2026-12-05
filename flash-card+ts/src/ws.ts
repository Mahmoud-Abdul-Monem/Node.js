import type { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "./shared/types.ts";

type StudySocketServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function attachStudySockets(io: StudySocketServer): void {
  const emitPresence = (): void => {
    io.emit("study:presence", { count: io.sockets.sockets.size });
  };

  io.on("connection", (socket) => {
    emitPresence();

    socket.on("study:finish", (payload) => {
      if (
        !payload ||
        typeof payload.accuracy !== "number" ||
        !Number.isFinite(payload.accuracy) ||
        typeof payload.collectionTitle !== "string"
      ) {
        return;
      }

      const accuracy = Math.round(Math.min(100, Math.max(0, payload.accuracy)));
      const collectionTitle = payload.collectionTitle.trim().slice(0, 80) || "a deck";

      socket.broadcast.emit("study:activity", {
        text: `A student finished ${collectionTitle} (${accuracy}% accuracy)`,
      });
    });

    socket.on("disconnect", emitPresence);
  });
}
