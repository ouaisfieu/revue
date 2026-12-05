// La Belgique vue d'ailleurs : affichage de la revue de presse.
// Les données sont dans le dossier data/ (articles.json, angles.json, chronologie.json).

const $ = (sel) => document.querySelector(sel);

const etat = { articles: [], angles: [], chrono: [] };

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
function dateFr(iso) {
  const [a, m, j] = iso.split("-").map(Number);
  return `${j} ${MOIS[m - 1]} ${a}`;
}

function echap(txt) {
  return String(txt ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function remplirSelect(id, valeurs) {
  const sel = $(id);
  [...new Set(valeurs)].sort((a, b) => a.localeCompare(b, "fr")).forEach((v) => {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = v;
    sel.appendChild(o);
  });
}

function nomAngle(id) {
  const a = etat.angles.find((x) => x.id === id);
  return a ? a.nom : id;
}

function carte(art) {
  const angles = (art.angles || [])
    .map((id) => `<button type="button" class="tag" data-angle="${echap(id)}">${echap(nomAngle(id))}</button>`)
    .join("");
  return `
  <article class="carte">
    <div class="meta">
      <span class="pays">${echap(art.pays)}</span>
      <span>${echap(art.media)}</span>
      <span>${dateFr(art.date)}</span>
      <span class="type">${echap(art.type)}</span>
      <span class="langue">${echap(art.langue)}</span>
      ${art.note ? `<span class="alerte">${echap(art.note)}</span>` : ""}
    </div>
    <h3><a href="${echap(art.url)}" target="_blank" rel="noopener">${echap(art.titre)}</a></h3>
    ${art.auteur ? `<p class="auteur">par ${echap(art.auteur)}</p>` : ""}
    <p>${echap(art.resume)}</p>
    ${art.citation ? `<blockquote>« ${echap(art.citation)} »</blockquote>` : ""}
    <div class="tags">${angles}</div>
  </article>`;
}

function filtrer() {
  const q = $("#q").value.trim().toLowerCase();
  const pays = $("#f-pays").value;
  const langue = $("#f-langue").value;
  const type = $("#f-type").value;
  const angle = $("#f-angle").value;
  const tri = $("#f-tri").value;

  const res = etat.articles
    .filter((a) => !pays || a.pays === pays)
    .filter((a) => !langue || a.langue === langue)
    .filter((a) => !type || a.type === type)
    .filter((a) => !angle || (a.angles || []).includes(angle))
    .filter((a) => !q || [a.titre, a.media, a.resume, a.citation, a.pays, a.auteur].join(" ").toLowerCase().includes(q))
    .sort((a, b) => (tri === "asc" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));

  $("#count").textContent = `${res.length} article${res.length > 1 ? "s" : ""}`;
  $("#liste").innerHTML = res.length ? res.map(carte).join("") : `<p class="vide">Aucun article ne correspond.</p>`;
}

function choisirAngle(id) {
  $("#f-angle").value = id;
  location.hash = "#revue";
  filtrer();
}

function afficherAngles() {
  $("#angles-liste").innerHTML = etat.angles
    .map((a) => {
      const n = etat.articles.filter((x) => (x.angles || []).includes(a.id)).length;
      return `<div class="angle">
        <h3>${echap(a.nom)}</h3>
        <p>${echap(a.texte)}</p>
        <button type="button" class="lien" data-angle="${echap(a.id)}">Voir les ${n} article${n > 1 ? "s" : ""} →</button>
      </div>`;
    })
    .join("");
}

function afficherChrono() {
  $("#chrono").innerHTML = etat.chrono
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => {
      const n = etat.articles.filter((x) => x.date === e.date).length;
      return `<li>
        <time>${dateFr(e.date)}</time>
        <h3>${echap(e.titre)}</h3>
        <p>${echap(e.texte)} ${e.source ? `<a href="${echap(e.source)}" target="_blank" rel="noopener">Source</a>` : ""}</p>
        ${n ? `<p class="petit">${n} article${n > 1 ? "s" : ""} étranger${n > 1 ? "s" : ""} ce jour-là</p>` : ""}
      </li>`;
    })
    .join("");
}

function afficherStats() {
  const pays = new Set(etat.articles.map((a) => a.pays)).size;
  const langues = new Set(etat.articles.map((a) => a.langue)).size;
  const medias = new Set(etat.articles.map((a) => a.media)).size;
  $("#stats").textContent = `${etat.articles.length} articles · ${medias} médias · ${pays} pays ou zones · ${langues} langues`;
  const maj = etat.articles.map((a) => a.date).sort().pop();
  $("#maj").textContent = maj ? `article le plus récent du ${dateFr(maj)}` : "";
}

function montrerPanneau() {
  const id = (location.hash || "#revue").slice(1);
  const existe = document.getElementById(id)?.classList.contains("panel");
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("actif", p.id === (existe ? id : "revue")));
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("actif", t.getAttribute("href") === `#${existe ? id : "revue"}`));
}

async function demarrer() {
  try {
    const [articles, angles, chrono] = await Promise.all(
      ["data/articles.json", "data/angles.json", "data/chronologie.json"].map((f) => fetch(f).then((r) => r.json()))
    );
    Object.assign(etat, { articles, angles, chrono });
  } catch (e) {
    $("#liste").innerHTML = `<p class="vide">Impossible de charger les données. Si vous ouvrez le fichier directement sur votre ordinateur, passez plutôt par le site en ligne.</p>`;
    console.error(e);
    return;
  }

  remplirSelect("#f-pays", etat.articles.map((a) => a.pays));
  remplirSelect("#f-langue", etat.articles.map((a) => a.langue));
  remplirSelect("#f-type", etat.articles.map((a) => a.type));
  etat.angles.forEach((a) => {
    const o = document.createElement("option");
    o.value = a.id;
    o.textContent = a.nom;
    $("#f-angle").appendChild(o);
  });

  $("#filters").addEventListener("input", filtrer);
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-angle]");
    if (b) choisirAngle(b.dataset.angle);
  });

  afficherStats();
  afficherAngles();
  afficherChrono();
  filtrer();
}

window.addEventListener("hashchange", montrerPanneau);
montrerPanneau();
demarrer();
