#!/usr/bin/env node
// Sinkronisasi satu sumber file: Muse Space belajar-psikologi -> website ini.
// Default DRY-RUN: hanya melaporkan. Pakai --apply untuk benar-benar menyalin.
// File runtime adapter standalone TIDAK PERNAH ditimpa (progres per Chrome,
// API key pengguna / mode lokal, lagu dan gambar teks, lepas SDK Muse).
// Website tidak boleh ketinggalan versi Muse — termasuk Video Kuliah dan
// Latihan Variasi. Lihat WORKFLOW.md.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const spaceSrc = resolve(root, "..", "ts-spaces", "belajar-psikologi", "client", "src");
const standaloneSrc = join(root, "src");
const apply = process.argv.includes("--apply");

// File bersama apa adanya.
const SHARED = ["curriculum.ts", "kurikulum-lanjutan.ts", "kurikulum-lanjutan-data.ts", "kuliah-data.ts", "video-latihan-data.ts", "diktat.ts", "rangkuman-video.ts", "suara.tsx"];
// File bersama dengan tambalan runtime website (impor api lokal, gambar
// teks, panel Otak Saka, label mode Saka). Tampilan dan fitur tidak berubah.
const PATCHED = ["App.tsx", "Kuliah.tsx", "VideoKuliah.tsx", "VideoYoutube.tsx", "LatihanVariasi.tsx"];
const ADAPTERS = [
  "api.ts", "saka-ai.ts", "suara-ai.ts", "SakaSettings.tsx", "provider.ts", "gemini.ts",
  "music.ts", "main.tsx", "theme.css", "characters-data.ts", "vite-env.d.ts",
];

const SECRET_PATTERNS = [
  /AIza[0-9A-Za-z_-]{20,}/, /\bAQ\.[0-9A-Za-z_-]{20,}/,
  /ghp_[0-9A-Za-z]{20,}/, /github_pat_[0-9A-Za-z_]{20,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /sk-[0-9A-Za-z]{20,}/, /gsk_[0-9A-Za-z]{20,}/,
];
const hash = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 12);

const ASSET = {
  saka: "sakaImg as saka", sakaTenang: "sakaTenangImg as sakaTenang",
  nara: "naraImg as nara", kamuCowok: "kamuCowokImg as kamuCowok",
  kamuCewek: "kamuCewekImg as kamuCewek",
  qori: "qoriImg as qori", bibo: "biboImg as bibo",
};

function patchCommon(t) {
  t = t.replace(
    'import { api, type ApiResponse } from "./api";\nimport { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };\nimport type { Actions } from "../../server/src/actions";\n',
    'import { api, FIELDS, type ApiResponse } from "./api";\n',
  );
  t = t.replace("\nconst FIELDS = actionFields<typeof Actions>();\n", "\n");
  const used = [];
  for (const [name, alias] of Object.entries(ASSET)) {
    const line = new RegExp(`import ${name} from "\\./assets/[^"]+";\\n`);
    if (line.test(t)) { used.push(alias); t = t.replace(line, ""); }
  }
  if (used.length) {
    t = t.replace(/(import \{[^}]*\} from "\.\/music";\n)/,
      `$1import { ${used.join(", ")} } from "./characters-data";\n`);
  }
  return t;
}

function patchFile(name, t) {
  t = patchCommon(t);
  if (name === "App.tsx") {
    t = "// File asli Muse Space belajar-psikologi (satu sumber). Adaptasi website\n"
      + "// hanya: api lokal Chrome (./api), gambar karakter teks (./characters-data),\n"
      + "// dan panel API key Saka di Profil. Tampilan/fitur tidak digambar ulang.\n" + t;
    t = t.replace('import { KuliahTab, SakaBerpikir } from "./Kuliah";',
      'import { KuliahTab, SakaBerpikir } from "./Kuliah";\nimport { SakaSettings } from "./SakaSettings";');
    if (!t.includes('import { SakaSettings }')) throw new Error("App.tsx: impor Kuliah tidak ketemu, periksa manual");
    const bantuan = '      <section className="card px-4 py-3.5" style={{ borderColor: "var(--green)" }}>';
    if (!t.includes(bantuan)) throw new Error("App.tsx: kartu jalur bantuan tidak ketemu, periksa manual");
    t = t.replace(bantuan, `      <SakaSettings />\n\n${bantuan}`);
    t = t.replace("Progres tiap aplikasi terpisah.",
      "Progres tiap aplikasi terpisah. Progres, jurnal, dan laporan website ini tersimpan hanya di Chrome perangkat ini — terpisah dari Muse, jadi HP baru mulai dari awal.");
  }
  if (name === "Kuliah.tsx") {
    t = t.replace("Semua catatan tersimpan di server (tabel records).",
      "Di website semua catatan tersimpan hanya di Chrome pengguna (./api).");
    t = t.replace('import { pop } from "./music";',
      'import { pop } from "./music";\nimport { SakaModeBadge } from "./SakaSettings";');
    const err = '    onError: (e) => setMsgs((m) => [...m, { role: "saka", text: e instanceof Error && e.message ? `Aku belum bisa menjawab. ${e.message}` : "Aku sedang tidak bisa menjawab — sambungannya putus. Coba lagi sebentar lagi, pertanyaanmu tidak hilang dari kepalamu." }]),';
    if (!t.includes(err)) throw new Error("Kuliah.tsx: onError diskusi tidak ketemu, periksa manual");
    t = t.replace(err, '    onError: (e) => setMsgs((m) => [...m, { role: "saka", text: e instanceof Error && e.message ? `Aku belum bisa menjawab lewat AI-mu. ${e.message} Key bisa diperiksa di Profil > Otak Saka, atau hapus key-nya untuk kembali ke mode lokal.` : "Aku sedang tidak bisa menjawab — sambungannya putus. Coba lagi sebentar lagi." }]),');
    const back = '      <Back title="Diskusi dengan Saka" onBack={onBack} />';
    if (!t.includes(back)) throw new Error("Kuliah.tsx: layar Diskusi tidak ketemu, periksa manual");
    t = t.replace(back, `${back}\n      <SakaModeBadge />`);
    t = t.replace('setFeedback("Refleksimu tersimpan. Saka sedang tidak bisa menjawab sekarang — coba minta umpan balik lagi nanti.");',
      'setFeedback("Refleksimu tersimpan. Saka sedang tidak bisa menjawab sekarang — periksa key di Profil > Otak Saka, lalu coba lagi.");');
  }
  return t;
}

let changed = 0, same = 0, problems = 0;
console.log(`Mode: ${apply ? "APPLY (menyalin)" : "DRY-RUN (tidak mengubah apa pun)"}`);
console.log(`Sumber Muse : ${spaceSrc}`);
console.log(`Standalone   : ${standaloneSrc}\n`);

for (const name of [...SHARED, ...PATCHED]) {
  const from = join(spaceSrc, name), to = join(standaloneSrc, name);
  if (!existsSync(from)) { console.log(`HILANG-DI-MUSE  ${name}`); problems++; continue; }
  let next;
  try {
    next = PATCHED.includes(name) ? patchFile(name, readFileSync(from, "utf8")) : readFileSync(from, "utf8");
  } catch (e) { console.log(`PATCH-GAGAL     ${name}: ${e.message}`); problems++; continue; }
  if (SECRET_PATTERNS.some((p) => p.test(next))) {
    console.log(`SECRET-DITOLAK  ${name} (tidak disalin)`); problems++; continue;
  }
  const now = existsSync(to) ? readFileSync(to, "utf8") : null;
  if (now === next) { console.log(`sama            ${name} ${hash(next)}`); same++; continue; }
  console.log(`${now === null ? "BARU           " : "BERUBAH        "} ${name} ${now ? hash(now) : "-"} -> ${hash(next)}`);
  changed++;
  if (apply) writeFileSync(to, next);
}
console.log(`\nAdapter standalone (tidak pernah ditimpa): ${ADAPTERS.join(", ")}`);
console.log(`Gambar dan lagu: bila aset Muse berubah, buat ulang src/characters-data.ts dan public/music-*.txt dari client/src/assets.`);
console.log(`\n${same} sama, ${changed} berubah${apply ? " (disalin)" : " (dry-run)"}, ${problems} masalah.`);
if (problems) process.exit(1);
