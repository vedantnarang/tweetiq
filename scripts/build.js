// Bundles the three entry scripts and copies static files into dist/.
import { cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
process.chdir(root);

await rm("dist", { recursive: true, force: true });

await build({
  loader: { ".woff2": "dataurl" },
  entryPoints: ["src/page/drawer.css", "src/page/main.js", "src/bridge/bridge.js", "src/popup/popup.js"],
  outbase: "src",
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome111",
});

for (const path of ["fonts/FFL.txt", "fonts/OFL.txt", "manifest.json", "popup/popup.html", "popup/popup.css", "icons"]) {
  await cp(`src/${path}`, `dist/${path}`, { recursive: true });
}
