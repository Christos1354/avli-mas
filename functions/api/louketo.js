// Λουκέτα των εφαρμογών — 23-12-2026. Κοινός πίνακας για όλες τις εφαρμογές του Χρίστου.
// GET  -> { "Οκτώηχος": 1, "Σοφοί": 0, ... }  (0 = ανοιχτή, 1 = κλειδωμένη). Σταθερό 1: όποια συσκευή έγραψε μία φορά τον κωδικό δεν τον ξαναγράφει.
// POST -> μόνο με το προσωπικό κλειδί (εδώ υπάρχει μόνο το αποτύπωμά του) ΚΑΙ τον κωδικό που όρισε ο Χρίστος στη σελίδα.
//   { key, ti:"state" } | { key, ti:"orise", code } | { key, ti:"mpes", code } -> { token } | { key, token, app, on }
// 5 λάθος κωδικοί -> κλείδωμα 15 λεπτά. Για μηδενισμό ξεχασμένου κωδικού: αύξησε το GENIA κατά 1.
const GENIA = 1, ORIO = 5, PAFSI = 15 * 60000, SYNEDRIA = 20 * 60000, THYMATAI = 365 * 24 * 3600000; // THYMATAI: συσκευή που διάλεξε «Να με θυμάται»
const SELIDA = "https://efarmoges-4all.pages.dev";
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
  (r.results || []).forEach(x => { if (x.app in m) m[x.app] = x.ts ? 1 : 0; });
  return m;
}
export async function onRequestOptions() { return new Response(null, { status: 204, headers: H }); }
export async function onRequestGet({ env }) {
  try { return out(await pinakas(env.DB)); } catch (e) { return out({ error: "db" }, 500); }
}
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async t => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
const tyxaio = () => hex(crypto.getRandomValues(new Uint8Array(24)));
async function apotypoma(code, salt) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(code.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 15000 }, k, 256));
}
async function neaSynedria(db, menei) {
  const t = tyxaio(), now = Date.now();
  await db.prepare("DELETE FROM louketa_syn WHERE lixi < ?").bind(now).run();
  await db.prepare("INSERT INTO louketa_syn(h, lixi) VALUES(?, ?)").bind(await sha(t), now + (menei === true ? THYMATAI : SYNEDRIA)).run();
  return t;
}
export async function onRequestPost({ request, env }) {
  if (request.headers.get("origin") !== SELIDA) return out({ error: "origin" }, 403);
  let b; try { b = await request.json(); } catch (e) { b = null; }
  if (!b || typeof b !== "object") return out({ error: "json" }, 400);
  if (await sha(String(b.key || "")) !== KEYHASH) return out({ error: "key" }, 403);
  const db = env.DB, now = Date.now();
  try {
    await db.prepare("CREATE TABLE IF NOT EXISTS louketa_kod(id INTEGER PRIMARY KEY, salt TEXT, h TEXT, lathi INTEGER DEFAULT 0, mexri INTEGER DEFAULT 0)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS louketa_syn(h TEXT PRIMARY KEY, lixi INTEGER)").run();
    const row = async () => (await db.prepare("SELECT * FROM louketa_kod WHERE id = ?").bind(GENIA).all()).results[0];
    if (b.ti === "state") return out({ orismenos: !!(await row()) });
    if (b.ti === "orise") {
      const c = String(b.code || "").trim();
      if (c.length < 8 || c.length > 200) return out({ error: "mikros" }, 400);
      const salt = tyxaio(), h = await apotypoma(c, salt);
      await db.prepare("INSERT OR IGNORE INTO louketa_kod(id, salt, h) VALUES(?, ?, ?)").bind(GENIA, salt, h).run();
      if ((await row()).salt !== salt) return out({ error: "yparxei" }, 409);
      return out({ token: await neaSynedria(db, b.menei) });
    }
    if (b.ti === "mpes") {
      if (!(await row())) return out({ error: "oxi-orismenos" }, 409);
      /* μετρά την προσπάθεια ΠΡΙΝ τον έλεγχο, ώστε να μην παρακάμπτεται με πολλές μαζί */
      await db.prepare("UPDATE louketa_kod SET lathi = 0, mexri = 0 WHERE id = ? AND mexri > 0 AND mexri <= ?").bind(GENIA, now).run();
      const u = (await db.prepare("UPDATE louketa_kod SET lathi = lathi + 1, mexri = CASE WHEN lathi + 1 >= ? THEN ? ELSE 0 END WHERE id = ? AND mexri = 0 RETURNING salt, h, lathi").bind(ORIO, now + PAFSI, GENIA).all()).results[0];
      if (!u) return out({ error: "pafsi", lepta: Math.max(1, Math.ceil(((await row()).mexri - now) / 60000)) }, 429);
      if (await apotypoma(String(b.code || "").trim().slice(0, 200), u.salt) !== u.h)
        return u.lathi >= ORIO ? out({ error: "pafsi", lepta: 15 }, 429) : out({ error: "kodikos", menoun: ORIO - u.lathi }, 403);
      await db.prepare("UPDATE louketa_kod SET lathi = 0, mexri = 0 WHERE id = ?").bind(GENIA).run();
      return out({ token: await neaSynedria(db, b.menei) });
    }
    const syn = (await db.prepare("SELECT lixi FROM louketa_syn WHERE h = ? AND lixi > ?").bind(await sha(String(b.token || "")), now).all()).results[0];
    if (!syn) return out({ error: "synedria" }, 401);
    if (b.ti === "elegxos") return out({ ok: true });
    if (b.ti === "eksodos") { await db.prepare("DELETE FROM louketa_syn WHERE h = ?").bind(await sha(String(b.token))).run(); return out({ ok: true }); }
    if (!APPS.includes(b.app)) return out({ error: "app" }, 400);
    await pinakas(db);
    await db.prepare("INSERT INTO louketa(app, ts) VALUES(?, ?) ON CONFLICT(app) DO UPDATE SET ts = excluded.ts").bind(b.app, b.on ? 1 : 0).run();
    return out(await pinakas(db));
  } catch (e) { return out({ error: "db" }, 500); }
}
