// Regenerates public/flowers/CREDITS.md from src/lib/credits.ts (single source of truth).
// Usage: node scripts/credits-md.mjs
import { writeFileSync } from "node:fs";
const { PHOTO_CREDITS } = await import("../src/lib/credits.ts");
const rows = PHOTO_CREDITS.map((c) => `| ${c.files.join(", ")} | [${c.title}](${c.source}) | ${c.author} | [${c.licence}](${c.licenceUrl}) | ${c.changes} |`);
writeFileSync(new URL("../public/flowers/CREDITS.md", import.meta.url),
  ["# Photo credits", "", "Photos from Wikimedia Commons. Each file keeps the licence of its source; CC BY-SA derivatives are shared under the same licence. Also shown at /credits.", "",
   "| file | original | author | licence | changes |", "|---|---|---|---|---|", ...rows, ""].join("\n"));
console.log(`wrote ${rows.length} rows`);
