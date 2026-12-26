import path from "node:path";
import { createApp } from "./app.js";

/**
 * Standalone production server: serves the built SPA (`dist/`) and the API on
 * one port. Use `npm run start` after `npm run build`.
 */
const port = Number(process.env.PORT ?? 8787);
const app = createApp({ siteDir: path.resolve("dist") });

app.listen(port, "0.0.0.0", () => {
  // eslint-disable-next-line no-console
  console.log(`[server] portfolio + api listening on http://localhost:${port}`);
});
