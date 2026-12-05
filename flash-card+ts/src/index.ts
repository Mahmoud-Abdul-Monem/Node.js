import { createApp } from "./app.ts";
import { safeEnv } from "./lib/env.ts";
import { createServer } from "node:http";
import { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "./shared/types.ts";
import { attachStudySockets } from "./ws.ts";

const app = createApp();
const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer);
attachStudySockets(io);
const PORT = Number(safeEnv.PORT) || 3000;

httpServer.listen(PORT, () => {
  console.log(`Flashcards server running at http://localhost:${PORT}`);
});
