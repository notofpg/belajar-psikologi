import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

// Versi cache service worker mengikuti isi build, supaya cache lama
// (aset ber-hash dari build sebelumnya) dibersihkan otomatis saat update.
function swCacheVersion(): Plugin {
  return {
    name: "bp-sw-cache-version",
    apply: "build",
    closeBundle() {
      const dist = join(process.cwd(), "dist");
      const hash = createHash("sha256");
      for (const name of readdirSync(join(dist, "assets")).sort()) hash.update(name);
      const version = hash.digest("hex").slice(0, 10);
      const swPath = join(dist, "sw.js");
      const assetFiles = readdirSync(join(dist, "assets"))
        .filter((name) => /\.(js|css)$/.test(name))
        .sort()
        .map((name) => `./assets/${name}`);
      // Nama cache di public/sw.js adalah "belajar-psikologi-<versi>".
      writeFileSync(
        swPath,
        readFileSync(swPath, "utf8")
          .replace(/belajar-psikologi-[^"]+/, `belajar-psikologi-${version}`)
          .replace("/*__BUILD_ASSETS__*/ []", JSON.stringify(assetFiles)),
      );
    },
  };
}

// Belajar Psikologi standalone: SPA tanpa server sendiri (PWA).
// Untuk GitHub Pages di subpath repo, build dengan --base=/belajar-psikologi/
export default defineConfig({
  plugins: [react(), tailwindcss(), swCacheVersion()],
  build: { outDir: "dist", sourcemap: false },
  preview: { port: 4174 },
});
