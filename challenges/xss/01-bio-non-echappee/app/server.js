// Challenge XSS 01 — bio non échappée (mini réseau social, esprit Social140)
// Volontairement vulnérable : la bio est affichée sans échappement.
// Le flag vient de la variable d'environnement FLAG, jamais du code.
const http = require("http");
const { URL } = require("url");

const FLAG = process.env.FLAG || "FLAG{exemple_factice}";
const PORT = process.env.PORT || 3000;

// Base factice en mémoire
const users = new Map(); // pseudo -> { bio }
const collected = [];    // ce que le bot admin a "exfiltré" vers /collect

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
function adminVisit(pseudo) {
  const user = users.get(pseudo);
  if (!user) return;
  const bio = user.bio;
  const executes = /<script[\s>]/i.test(bio) || /on\w+\s*=/i.test(bio) || /<svg[\s>]/i.test(bio) || /<img[^>]+onerror/i.test(bio);
  const exfiltrates = /document\.cookie/.test(bio) && /collect/.test(bio);
  if (executes && exfiltrates) {
    collected.push({ pseudo, cookie: `flag=${FLAG}`, at: new Date().toISOString() });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  res.setHeader("Content-Type", "text/html; charset=utf-8");

  if (url.pathname === "/" && req.method === "GET") {
    const list = [...users.keys()]
      .map((p) => `<li><a href="/u/${encodeURIComponent(p)}">@${p}</a></li>`)
      .join("");
    return res.end(page("Mini140", `
      <p>140 caractères pour dire l'essentiel. Crée ton profil, écris ta bio.</p>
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
    users.set(pseudo, { bio });
    res.statusCode = 302;
    res.setHeader("Location", `/u/${encodeURIComponent(pseudo)}`);
    return res.end();
  }

  const profileMatch = url.pathname.match(/^\/u\/(.+)$/);
  if (profileMatch && req.method === "GET") {
    const pseudo = decodeURIComponent(profileMatch[1]);
    const user = users.get(pseudo);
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
    adminVisit(pseudo);
    return res.end(page("Signalé", "<p>L'admin a visité le profil signalé. Merci.</p>"));
  }

  if (url.pathname === "/collect" && req.method === "GET") {
    const items = collected
      .map((c) => `<li>${c.at} — profil @${c.pseudo} : <code>${c.cookie}</code></li>`)
      .join("");
    return res.end(page("Boîte de réception", `<h2>Reçu</h2><ul>${items || "<li>Rien pour l'instant</li>"}</ul>`));
  }

  res.statusCode = 404;
  res.end(page("404", "<p>Page introuvable.</p>"));
});

server.listen(PORT, () => console.log(`Mini140 challenge sur le port ${PORT}`));
