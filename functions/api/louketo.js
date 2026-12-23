// Λουκέτα των εφαρμογών — 23-12-2026. Κοινός πίνακας για όλες τις εφαρμογές του Χρίστου.
// GET  -> { "Οκτώηχος": 1, "Σοφοί": 0, ... }  (0 = ανοιχτή, αλλιώς η στιγμή που κλειδώθηκε)
// POST { key, app, on } -> αλλάζει μία εφαρμογή. Μόνο με το προσωπικό κλειδί (εδώ υπάρχει μόνο το αποτύπωμά του).
const KEYHASH = "1f5f81602cee708db73587b9c9ba0836d45fbd4b431b6ad448b715ba87ca1efc";
const APPS = ["InnerLife", "InnerLife 4all", "InnerLight 4all", "Οι εφαρμογές του Χρίστου", "Συγχορδίες", "Μαθαίνω κιθάρα", "Αγγλικά σε 5 λεπτά", "Οκτώηχος", "Διαστήματα", "Σοφοί", "Το Πρόγραμμά μας", "Παγκόσμιος Παλμός", "Αυτοεξέλιξη", "Αυτογνωσία", "Καλή Μέρα μου", "Η Αυλή μας", "Παίζω με τον Παππού", "Φύλακας", "Αλήθεια ή AI", "Σοφία του Κόσμου", "Μικρός Ζωγράφος", "Παιχνιδόκοσμος", "Κωδικοί QR", "Μια ζωή, μια ιστορία", "Έτοιμος για τη Ζωή", "Υγεία", "Self-care", "Φωτογραφίες", "Μνήμη και Σοφία", "Μαθήματα Αγγλικών (παλιά έκδοση)"];
const ARXIKA = { "Οκτώηχος": 1, "Διαστήματα": 1 };
const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type" };
const out = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: H });

async function pinakas(db) {
  const m = {};
  APPS.forEach(a => { m[a] = ARXIKA[a] || 0; });
  const q = () => db.prepare("SELECT app, ts FROM louketa").all();
  let r;
  try { r = await q(); }
  catch (e) { await db.prepare("CREATE TABLE IF NOT EXISTS louketa(app TEXT PRIMARY KEY, ts INTEGER)").run(); r = await q(); }
  (r.results || []).forEach(x => { if (x.app in m) m[x.app] = x.ts; });
  return m;
}
export async function onRequestOptions() { return new Response(null, { status: 204, headers: H }); }
export async function onRequestGet({ env }) {
  try { return out(await pinakas(env.DB)); } catch (e) { return out({ error: "db" }, 500); }
}
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch (e) { return out({ error: "json" }, 400); }
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String((b && b.key) || "")));
  const h = [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, "0")).join("");
  if (h !== KEYHASH) return out({ error: "key" }, 403);
  if (!APPS.includes(b.app)) return out({ error: "app" }, 400);
  try {
    await pinakas(env.DB);
    await env.DB.prepare("INSERT INTO louketa(app, ts) VALUES(?, ?) ON CONFLICT(app) DO UPDATE SET ts = excluded.ts").bind(b.app, b.on ? Date.now() : 0).run();
    return out(await pinakas(env.DB));
  } catch (e) { return out({ error: "db" }, 500); }
}
