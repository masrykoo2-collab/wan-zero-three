import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
// Product images are stored as base64 text chunks (assets/<product>/<file>.b64.NN)
// because the GitHub connector cannot push binary files. Reassemble byte-for-byte.
const assetsDir = join(process.cwd(), "assets");
if (existsSync(assetsDir)) {
  for (const product of readdirSync(assetsDir)) {
    const dir = join(assetsDir, product);
    const groups = {};
    for (const name of readdirSync(dir).sort()) {
      const m = name.match(/^(.*)\.b64\.(\d+)$/);
      if (!m) continue;
      (groups[m[1]] ??= []).push(name);
    }
    const outDir = join(process.cwd(), "public", "images", "products", product);
    mkdirSync(outDir, { recursive: true });
    for (const [file, chunks] of Object.entries(groups)) {
      const b64 = chunks.sort().map((c) => readFileSync(join(dir, c), "utf8")).join("");
      writeFileSync(join(outDir, file), Buffer.from(b64, "base64"));
    }
  }
}
