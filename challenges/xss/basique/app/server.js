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
  html: process.env.FLAG_HTML || "KAWA{exemple_html}",
  textarea: process.env.FLAG_TEXTAREA || "KAWA{exemple_textarea}",
  image: process.env.FLAG_IMAGE || "KAWA{exemple_image}",
  titre: process.env.FLAG_TITRE || "KAWA{exemple_titre}",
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
<p><a href="/">Tous les défis du sous domaine basique</a></p></body></html>`;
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
      <p>Des petits XSS basiques, du plus simple au moins simple. Ton espace est personnel.</p>
      <ol>
        <li><a href="/html">Niveau 1 — Le HTML</a> — ton message accepte les balises.</li>
        <li><a href="/reflet">Niveau 2 — Le reflet</a> — la recherche réaffiche ce que tu tapes.</li>
        <li><a href="/attribut">Niveau 3 — L'attribut</a> — ton pseudo finit dans un attribut HTML.</li>
        <li><a href="/lien">Niveau 4 — Le lien</a> — ton site web devient un lien cliquable.</li>
        <li><a href="/image">Niveau 5 — L'image</a> — l'adresse de ton avatar n'est pas vérifiée.</li>
        <li><a href="/textarea">Niveau 6 — Le textarea</a> — ta signature est rangée dans une zone de texte.</li>
        <li><a href="/titre">Niveau 7 — Le titre</a> — le titre de la page répète ta recherche.</li>
      </ol>`));
  }

  // Niveau 1 : XSS réfléchi. FAILLE VOLONTAIRE : q réaffiché sans échappement.
  if (url.pathname === "/reflet") {
    const q = url.searchParams.get("q") || "";
    if (q && alerte(q) && (/<script[\s>]/i.test(q) || /on\w+\s*=/i.test(q) || /<svg[\s>]/i.test(q) || /<img[^>]+onerror/i.test(q))) {
      return res.end(gagne("reflet"));
    }
    return res.end(page("Niveau 2 — Le reflet", `
      <h2>Niveau 2 — Le reflet</h2>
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
      return res.end(gagne("attribut"));
    }
    return res.end(page("Niveau 3 — L'attribut", `
      <h2>Niveau 3 — L'attribut</h2>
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
      return res.end(gagne("lien"));
    }
    return res.end(page("Niveau 4 — Le lien", `
      <h2>Niveau 4 — Le lien</h2>
      <p>Objectif : faire exécuter une <code>alert()</code> au clic sur ton site web. Tous les liens ne commencent pas par https…</p>
      <form method="get" action="/lien">
        <label>Ton site web <input name="site" size="50" placeholder="https://…"></label>
        <button>Enregistrer</button>
      </form>
      ${site ? `<p>Ton site : <a href="${site}">clique ici</a></p>` : ""}`));
  }

  // Le HTML : injection de balise. FAILLE VOLONTAIRE : message affiché sans échappement.
  if (url.pathname === "/html") {
    const message = url.searchParams.get("message") || "";
    if (message && /<input[\s>]/i.test(message)) {
      return res.end(gagne("html"));
    }
    return res.end(page("Niveau 1 — Le HTML", `
      <h2>Niveau 1 — Le HTML</h2>
      <p>Objectif : faire apparaître un champ de texte supplémentaire dans ton message, avec une balise HTML.</p>
      <form method="get" action="/html">
        <label>Ton message <input name="message" size="50"></label>
        <button>Publier</button>
      </form>
      ${message ? `<div>Ton message : ${message}</div>` : ""}`));
  }

  // Le textarea : sortie de zone de texte. FAILLE VOLONTAIRE : signature dans <textarea> sans échappement.
  if (url.pathname === "/textarea") {
    const signature = url.searchParams.get("signature") || "";
    if (signature && alerte(signature) && /<\/textarea>/i.test(signature)) {
      return res.end(gagne("textarea"));
    }
    return res.end(page("Niveau 6 — Le textarea", `
      <h2>Niveau 6 — Le textarea</h2>
      <p>Objectif : faire exécuter une <code>alert()</code>. Ta signature est rangée dans une zone de texte… à toi d'en sortir.</p>
      <form method="get" action="/textarea">
        <label>Ta signature <input name="signature" size="50"></label>
        <button>Enregistrer</button>
      </form>
      ${signature ? `<p>Ta signature :</p><textarea rows="3" cols="50">${signature}</textarea>` : ""}`));
  }

  // L'image : onerror. FAILLE VOLONTAIRE : adresse d'avatar dans src sans échappement.
  if (url.pathname === "/image") {
    const avatar = url.searchParams.get("avatar") || "";
    if (avatar && alerte(avatar) && /"\s*onerror\s*=/i.test(avatar)) {
      return res.end(gagne("image"));
    }
    return res.end(page("Niveau 5 — L'image", `
      <h2>Niveau 5 — L'image</h2>
      <p>Objectif : faire exécuter une <code>alert()</code> quand ton avatar ne charge pas.</p>
      <form method="get" action="/image">
        <label>Adresse de ton avatar <input name="avatar" size="50" placeholder="https://…/avatar.png"></label>
        <button>Enregistrer</button>
      </form>
      ${avatar ? `<p>Ton avatar :</p><img src="${avatar}" alt="avatar" width="80">` : ""}`));
  }

  // Le titre : FAILLE VOLONTAIRE : recherche réaffichée dans <title> sans échappement.
  if (url.pathname === "/titre") {
    const q = url.searchParams.get("q") || "";
    if (q && alerte(q) && /<\/title>/i.test(q)) {
      return res.end(gagne("titre"));
    }
    return res.end(`<!doctype html><html lang="fr"><head><meta charset="utf-8">
<title>Recherche : ${q}</title></head><body>
<h1>Mini140 — défis XSS</h1>
<h2>Niveau 7 — Le titre</h2>
<p>Objectif : faire exécuter une <code>alert()</code>. Le titre de cette page, dans l'onglet, répète ta recherche… à toi d'en sortir.</p>
<form method="get" action="/titre">
  <label>Rechercher <input name="q" size="50"></label>
  <button>Chercher</button>
</form>
${q ? `<p>Recherche enregistrée, regarde le titre de l'onglet.</p>` : ""}
<p><a href="/">Tous les défis</a></p></body></html>`);
  }

  res.statusCode = 404;
  res.end(page("404", "<p>Page introuvable.</p>"));
});

server.listen(PORT, () => console.log(`Défis XSS sur le port ${PORT}`));
