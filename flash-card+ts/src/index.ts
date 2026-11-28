import { createApp } from "./app.ts";
import { safeEnv } from "./lib/env.ts";

const app = createApp();
const PORT = Number(safeEnv.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Flashcards server running at http://localhost:${PORT}`);
});
