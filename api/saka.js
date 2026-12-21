// Fungsi server Vercel: AI bawaan Saka untuk pengguna tanpa API key.
// Key pemilik hanya di environment Vercel (GEMINI_API_KEY) dan tidak pernah
// sampai ke browser. Seluruh aturannya (prompt dikunci server, batas per
// IP/hari, model cepat di-cache, keselamatan) ada di api/_saka-core.js
// supaya bisa dites otomatis tanpa Vercel.
import { handlerSaka } from "./_saka-core.js";

export default handlerSaka;
