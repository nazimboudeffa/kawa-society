// Challenges XSS 02 à 04 — trois niveaux très simples, en progression.
// Volontairement vulnérables, isolés par joueur (session), solutions publiques.
// Les flags viennent des variables d'environnement, jamais du code.
const http = require("http");
const { URL } = require("url");
const crypto = require("crypto");

const FLAGS = {
  reflet: process.env.FLAG_REFLET || "KAWA{exemple_reflet}",
  attribut: process.env.FLAG_ATTRIBUT || "KAWA{exemple_attribut}",
  lien: process.env.FLAG_LIEN || "KAWA{exemple_lien}",
};
const PORT = process.env.PORT || 3000;
const TTL_MS = 60 * 60 * 1000;
const sessions = new Map();

function getSession(req, res) {
  const cookies = Object.fromEntries(
    (req.headers.cookie || "").split(";").map((c) => c.trim().split("=").map(decodeURIComponent)).filter((c) => c[0])
  );
  let id = cookies.session;
  if (!id || !sessions.has(id)) {
    id = crypto.randomUUID();
    sessions.set(id, { at: Date.now() });
    res.setHeader("Set-Cookie", `session=${id}; Path=/; HttpOnly; SameSite=Lax`);
  }
  const s = sessions.get(id); s.at = Date.now(); return s;
}
setInterval(() => {
  const limite = Date.now() - TTL_MS;
  for (const [id, s] of sessions) if (s.at < limite) sessions.delete(id);
}, 60 * 1000).unref();

function page(title, body) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<title>${title}</title></head><body>
<h1>Mini140 — défis XSS</h1>${body}
<p><a href="/">Les trois niveaux</a></p></body></html>`;
}
function gagne(niveau) {
  return page("Bravo", `<h2>Niveau ${niveau} réussi 🎉</h2><p>Ton flag : <code>${FLAGS[niveau]}</code></p>`);
}
const alerte = (s) => /alert\s*\(/.test(s);

const server = http.createServer(async (req, res) => {
  getSession(req, res);
  const url = new URL(req.url, "http://localhost");
  res.setHeader("Content-Type", "text/html; charset=utf-8");

  if (url.pathname === "/") {
    return res.end(page("Défis XSS", `
      <p>Trois petits XSS, du plus simple au moins simple. Ton espace est personnel.</p>
      <ol>
        <li><a href="/reflet">Le reflet</a> — la recherche réaffiche ce que tu tapes.</li>
        <li><a href="/attribut">L'attribut</a> — ton pseudo finit dans un attribut HTML.</li>
        <li><a href="/lien">Le lien</a> — ton site web devient un lien cliquable.</li>
      </ol>`));
  }

  // Niveau 1 : XSS réfléchi. FAILLE VOLONTAIRE : q réaffiché sans échappement.
  if (url.pathname === "/reflet") {
    const q = url.searchParams.get("q") || "";
    if (q && alerte(q) && (/<script[\s>]/i.test(q) || /on\w+\s*=/i.test(q) || /<svg[\s>]/i.test(q) || /<img[^>]+onerror/i.test(q))) {
      return res.end(gagne(1));
    }
    return res.end(page("Niveau 1 — Le reflet", `
      <h2>Niveau 1 — Le reflet</h2>
      <p>Objectif : faire exécuter une <code>alert()</code> dans cette page.</p>
      <form method="get" action="/reflet">
        <label>Rechercher <input name="q" size="50"></label>
        <button>Chercher</button>
      </form>
      ${q ? `<p>Résultats pour : ${q}</p><p>Aucun résultat.</p>` : ""}`));
  }

  // Niveau 2 : sortie d'attribut. FAILLE VOLONTAIRE : pseudo dans value="..." sans échappement.
  if (url.pathname === "/attribut") {
    const pseudo = url.searchParams.get("pseudo") || "";
    if (pseudo && alerte(pseudo) && /"\s*on\w+\s*=/i.test(pseudo)) {
      return res.end(gagne(2));
    }
    return res.end(page("Niveau 2 — L'attribut", `
      <h2>Niveau 2 — L'attribut</h2>
      <p>Objectif : faire exécuter une <code>alert()</code>. Ton pseudo est rangé dans un attribut du champ ci-dessous… à toi d'en sortir.</p>
      <form method="get" action="/attribut">
        <label>Pseudo <input name="pseudo" size="50" value="${pseudo}"></label>
        <button>Enregistrer</button>
      </form>
      ${pseudo ? `<p>Pseudo enregistré, survole le champ pour voir.</p>` : ""}`));
  }

  // Niveau 3 : lien javascript:. FAILLE VOLONTAIRE : href sans contrôle du schéma.
  if (url.pathname === "/lien") {
    const site = url.searchParams.get("site") || "";
    if (site && /^\s*javascript:/i.test(site) && alerte(site)) {
      return res.end(gagne(3));
    }
    return res.end(page("Niveau 3 — Le lien", `
      <h2>Niveau 3 — Le lien</h2>
      <p>Objectif : faire exécuter une <code>alert()</code> au clic sur ton site web. Tous les liens ne commencent pas par https…</p>
      <form method="get" action="/lien">
        <label>Ton site web <input name="site" size="50" placeholder="https://…"></label>
        <button>Enregistrer</button>
      </form>
      ${site ? `<p>Ton site : <a href="${site}">clique ici</a></p>` : ""}`));
  }

  res.statusCode = 404;
  res.end(page("404", "<p>Page introuvable.</p>"));
});

server.listen(PORT, () => console.log(`Défis XSS sur le port ${PORT}`));
