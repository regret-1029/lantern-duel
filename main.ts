// Lantern Duel — hand-in program (Node 22, standard library only).
// Copies the playable game/ and the maker's screenshots/ into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere), then
// writes dossier.json using the kit's vendored buildDossier. The same
// repository always produces byte-identical output.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps from the competition rules: 160 KiB of dossier text, at most 4
// screenshots of 256 KiB each, game/ within 993 entries and 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"),
    { recursive: true });
}
writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, caps));
console.log("Lantern Duel: game/, screenshots/ and dossier.json written to",
  outputDir);
