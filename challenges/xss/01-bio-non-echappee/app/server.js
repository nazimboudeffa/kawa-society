// Challenge XSS 01 — bio non échappée (mini réseau social, esprit Social140)
// Volontairement vulnérable : la bio est affichée sans échappement.
// Le flag vient de la variable d'environnement FLAG, jamais du code.
const http = require("http");
const { URL } = require("url");
const crypto = require("crypto");

const FLAG = process.env.FLAG || "FLAG{exemple_factice}";
const PORT = process.env.PORT || 3000;

// Base factice en mémoire, isolée par joueur : chaque visiteur a sa
// propre session (cookie "session"), ses profils et sa boîte /collect.
// Pour chaque personne qui teste, le challenge démarre à zéro, et le flag
// récupéré par un joueur n'est visible que par lui. Les sessions
// inactives sont purgées au bout d'une heure pour ne pas accumuler.
const TTL_MS = 60 * 60 * 1000;
const sessions = new Map(); // id -> { users: Map, collected: [], at }

function getSession(req, res) {
  const cookies = Object.fromEntries(
    (req.headers.cookie || "").split(";").map((c) => c.trim().split("=").map(decodeURIComponent)).filter((c) => c[0])
  );
  let id = cookies.session;
  if (!id || !sessions.has(id)) {
    id = crypto.randomUUID();
    sessions.set(id, { users: new Map(), collected: [], at: Date.now() });
    res.setHeader("Set-Cookie", `session=${id}; Path=/; HttpOnly; SameSite=Lax`);
  }
  const session = sessions.get(id);
  session.at = Date.now();
  return session;
}

function purge() {
  const limite = Date.now() - TTL_MS;
  for (const [id, session] of sessions) {
    if (session.at < limite) sessions.delete(id);
  }
}
setInterval(purge, 60 * 1000).unref();

function page(title, body) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<title>${title}</title></head><body>
<h1>Mini140</h1>${body}
<p><a href="/">Accueil</a></p></body></html>`;
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(new URLSearchParams(data)));
  });
}

// Bot admin simulé : visite le profil signalé avec le flag dans son cookie.
// Si la bio contient un script qui envoie document.cookie vers /collect,
// le bot "exécute" l'intention et dépose le cookie dans /collect.
function adminVisit(session, pseudo) {
  const user = session.users.get(pseudo);
  if (!user) return;
  const bio = user.bio;
  const executes = /<script[\s>]/i.test(bio) || /on\w+\s*=/i.test(bio) || /<svg[\s>]/i.test(bio) || /<img[^>]+onerror/i.test(bio);
  const exfiltrates = /document\.cookie/.test(bio) && /collect/.test(bio);
  if (executes && exfiltrates) {
    session.collected.push({ pseudo, cookie: `flag=${FLAG}`, at: new Date().toISOString() });
  }
}

const server = http.createServer(async (req, res) => {
  purge();
  const session = getSession(req, res);
  const url = new URL(req.url, "http://localhost");
  res.setHeader("Content-Type", "text/html; charset=utf-8");

  if (url.pathname === "/" && req.method === "GET") {
    const list = [...session.users.keys()]
      .map((p) => `<li><a href="/u/${encodeURIComponent(p)}">@${p}</a></li>`)
      .join("");
    return res.end(page("Mini140", `
      <p>140 caractères pour dire l'essentiel. Crée ton profil, écris ta bio.</p>
      <p>Ton espace est personnel : tu ne vois que tes profils et ta boîte de réception.</p>
      <form method="post" action="/profil">
        <label>Pseudo <input name="pseudo" maxlength="30" required></label><br>
        <label>Bio <input name="bio" maxlength="500" required></label><br>
        <button>Créer / mettre à jour</button>
      </form>
      <h2>Profils</h2><ul>${list || "<li>Aucun profil pour l'instant</li>"}</ul>
      <p><a href="/collect">Boîte de réception</a></p>`));
  }

  if (url.pathname === "/profil" && req.method === "POST") {
    const body = await readBody(req);
    const pseudo = (body.get("pseudo") || "").trim().slice(0, 30);
    const bio = (body.get("bio") || "").slice(0, 500);
    if (!pseudo) { res.statusCode = 400; return res.end(page("Erreur", "<p>Pseudo manquant.</p>")); }
    session.users.set(pseudo, { bio });
    res.statusCode = 302;
    res.setHeader("Location", `/u/${encodeURIComponent(pseudo)}`);
    return res.end();
  }

  const profileMatch = url.pathname.match(/^\/u\/(.+)$/);
  if (profileMatch && req.method === "GET") {
    const pseudo = decodeURIComponent(profileMatch[1]);
    const user = session.users.get(pseudo);
    if (!user) { res.statusCode = 404; return res.end(page("Introuvable", "<p>Profil introuvable.</p>")); }
    // FAILLE VOLONTAIRE : bio injectée telle quelle dans le HTML, sans échappement.
    return res.end(page(`@${pseudo}`, `
      <h2>@${pseudo}</h2>
      <div class="bio">${user.bio}</div>
      <form method="post" action="/signaler">
        <input type="hidden" name="pseudo" value="${pseudo}">
        <button>Signaler ce profil à l'admin</button>
      </form>`));
  }

  if (url.pathname === "/signaler" && req.method === "POST") {
    const body = await readBody(req);
    const pseudo = (body.get("pseudo") || "").trim();
    adminVisit(session, pseudo);
    return res.end(page("Signalé", "<p>L'admin a visité le profil signalé. Merci.</p>"));
  }

  if (url.pathname === "/collect" && req.method === "GET") {
    const items = session.collected
      .map((c) => `<li>${c.at} — profil @${c.pseudo} : <code>${c.cookie}</code></li>`)
      .join("");
    return res.end(page("Boîte de réception", `<h2>Reçu</h2><ul>${items || "<li>Rien pour l'instant</li>"}</ul>`));
  }

  res.statusCode = 404;
  res.end(page("404", "<p>Page introuvable.</p>"));
});

server.listen(PORT, () => console.log(`Mini140 challenge sur le port ${PORT}`));
