// La Belgique vue d'ailleurs : affichage de la revue de presse.
// Les données sont dans le dossier data/ (articles.json, angles.json, chronologie.json).

const $ = (sel) => document.querySelector(sel);

const etat = { articles: [], angles: [], chrono: [] };

// Région de chaque pays (pour la page « Pays par pays » et le filtre).
const REGIONS = {
  "Pays-Bas": "Pays-Bas",
  "Allemagne": "Allemagne, Autriche, Suisse",
  "Autriche": "Allemagne, Autriche, Suisse",
  "Suisse": "Allemagne, Autriche, Suisse",
  "France": "France et Europe francophone",
  "Luxembourg": "France et Europe francophone",
  "Italie": "Italie",
  "Espagne": "Péninsule ibérique",
  "Espagne (Catalogne)": "Péninsule ibérique",
  "Portugal": "Péninsule ibérique",
  "Slovaquie": "Europe centrale, orientale et Balkans",
  "Roumanie": "Europe centrale, orientale et Balkans",
  "Serbie": "Europe centrale, orientale et Balkans",
  "Hongrie": "Europe centrale, orientale et Balkans",
  "Pologne": "Europe centrale, orientale et Balkans",
  "Tchéquie": "Europe centrale, orientale et Balkans",
  "Moldavie": "Europe centrale, orientale et Balkans",
  "Ukraine": "Europe centrale, orientale et Balkans",
  "Grèce": "Europe centrale, orientale et Balkans",
  "Suède": "Pays nordiques et baltes",
  "Estonie": "Pays nordiques et baltes",
  "Finlande": "Pays nordiques et baltes",
  "États-Unis": "Monde anglophone",
  "International": "Monde anglophone",
  "Europe": "Monde anglophone",
  "UE (média basé à Bruxelles)": "Monde anglophone",
  "Russie": "Médias d'État",
  "Chine": "Médias d'État",
  "Turquie": "Asie, Moyen-Orient, Amériques",
  "Hong Kong": "Asie, Moyen-Orient, Amériques",
  "Corée du Sud": "Asie, Moyen-Orient, Amériques",
  "Inde": "Asie, Moyen-Orient, Amériques",
  "Qatar": "Asie, Moyen-Orient, Amériques",
  "Brésil": "Asie, Moyen-Orient, Amériques",
  "Mexique": "Asie, Moyen-Orient, Amériques",
  "Bangladesh": "Asie, Moyen-Orient, Amériques",
  "Azerbaïdjan": "Asie, Moyen-Orient, Amériques",
  "Liban": "Asie, Moyen-Orient, Amériques",
  "Thaïlande": "Asie, Moyen-Orient, Amériques",
  "Maroc": "Asie, Moyen-Orient, Amériques",
  "Chili": "Asie, Moyen-Orient, Amériques",
  "Argentine": "Asie, Moyen-Orient, Amériques",
  "Ouzbékistan": "Asie, Moyen-Orient, Amériques",
  "Pakistan": "Asie, Moyen-Orient, Amériques",
  "Taïwan": "Asie, Moyen-Orient, Amériques",
  "Émirats arabes unis": "Asie, Moyen-Orient, Amériques",
  "Royaume-Uni": "Monde anglophone",
  "Australie": "Monde anglophone",
  "Afrique du Sud": "Monde anglophone",
};
const region = (a) => REGIONS[a.pays] || "Autres";

const DEPECHE = (a) => (a.cadrage || "").startsWith("Dépêche d'agence reprise");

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

function citations(art) {
  return (art.citations || [])
    .map((c) => `<blockquote>
        <p class="orig">« ${echap(c.texte)} »</p>
        ${c.traduction ? `<p class="trad">${echap(c.traduction)}</p>` : ""}
        ${c.qui ? `<p class="qui">${echap(c.qui)}</p>` : ""}
      </blockquote>`)
    .join("");
}

function carte(art) {
  const angles = (art.angles || [])
    .map((id) => `<button type="button" class="tag" data-angle="${echap(id)}">${echap(nomAngle(id))}</button>`)
    .join("");
  const analyse = DEPECHE(art)
    ? `<p class="depeche">${echap(art.cadrage)}</p>`
    : `<div class="analyse">
        ${art.cadrage ? `<p><strong>Cadrage.</strong> ${echap(art.cadrage)}</p>` : ""}
        ${art.ton ? `<p><strong>Ton.</strong> ${echap(art.ton)}</p>` : ""}
      </div>`;
  return `
  <article class="carte${DEPECHE(art) ? " carte-depeche" : ""}">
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
    ${analyse}
    ${citations(art)}
    <div class="tags">${angles}</div>
  </article>`;
}

function poids(a) {
  if (DEPECHE(a)) return 0;
  return { Analyse: 3, Opinion: 3, Article: 2 }[a.type] || 1;
}

function filtrer() {
  const q = $("#q").value.trim().toLowerCase();
  const reg = $("#f-region").value;
  const pays = $("#f-pays").value;
  const langue = $("#f-langue").value;
  const type = $("#f-type").value;
  const angle = $("#f-angle").value;
  const tri = $("#f-tri").value;

  const texte = (a) =>
    [a.titre, a.media, a.resume, a.cadrage, a.ton, a.pays, a.auteur, ...(a.citations || []).flatMap((c) => [c.texte, c.traduction, c.qui])]
      .join(" ")
      .toLowerCase();

  const res = etat.articles
    .filter((a) => !reg || region(a) === reg)
    .filter((a) => !pays || a.pays === pays)
    .filter((a) => !langue || a.langue === langue)
    .filter((a) => !type || a.type === type)
    .filter((a) => !angle || (a.angles || []).includes(angle))
    .filter((a) => !q || texte(a).includes(q))
    .sort((a, b) => {
      if (tri === "asc") return a.date.localeCompare(b.date);
      if (tri === "analyse") return poids(b) - poids(a) || b.date.localeCompare(a.date);
      return b.date.localeCompare(a.date);
    });

  $("#count").textContent = `${res.length} article${res.length > 1 ? "s" : ""}`;
  $("#liste").innerHTML = res.length ? res.map(carte).join("") : `<p class="vide">Aucun article ne correspond.</p>`;
}

function reinitialiser() {
  ["#q", "#f-region", "#f-pays", "#f-langue", "#f-type", "#f-angle"].forEach((s) => ($(s).value = ""));
}

function voir(champ, valeur) {
  reinitialiser();
  $(champ).value = valeur;
  location.hash = "#revue";
  filtrer();
  window.scrollTo(0, 0);
}

function preparerRegions() {
  document.querySelectorAll(".region").forEach((div) => {
    const r = div.dataset.region;
    const n = etat.articles.filter((a) => region(a) === r).length;
    const medias = [...new Set(etat.articles.filter((a) => region(a) === r).map((a) => a.media))];
    const p = document.createElement("p");
    p.className = "region-pied";
    p.innerHTML = `<span class="petit">${medias.map(echap).join(" · ")}</span>
      <button type="button" class="lien" data-region="${echap(r)}">Voir les ${n} article${n > 1 ? "s" : ""} →</button>`;
    div.appendChild(p);
  });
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
        <p class="petit">${n ? `<span class="barre" style="width:${Math.min(n * 8, 300)}px"></span> ${n} article${n > 1 ? "s" : ""} étranger${n > 1 ? "s" : ""} ce jour-là` : "Aucun article étranger recensé ce jour-là"}</p>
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
  $("#maj").textContent = maj ? dateFr(maj) : "";
  if (etat.meta?.etat) $("#etat").textContent = etat.meta.etat;
}

function montrerPanneau() {
  const id = (location.hash || "#synthese").slice(1);
  const cible = document.getElementById(id)?.classList.contains("panel") ? id : "synthese";
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("actif", p.id === cible));
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("actif", t.getAttribute("href") === `#${cible}`));
}

async function demarrer() {
  try {
    const [articles, angles, chrono, meta] = await Promise.all(
      ["data/articles.json", "data/angles.json", "data/chronologie.json", "data/meta.json"].map((f) =>
        fetch(f, { cache: "no-cache" }).then((r) => r.json())
      )
    );
    Object.assign(etat, { articles, angles, chrono, meta });
  } catch (e) {
    $("#liste").innerHTML = `<p class="vide">Impossible de charger les données. Si vous ouvrez le fichier directement sur votre ordinateur, passez plutôt par le site en ligne.</p>`;
    console.error(e);
    return;
  }

  remplirSelect("#f-region", etat.articles.map(region));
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
    const b = ev.target.closest("[data-angle],button[data-region]");
    if (!b) return;
    if (b.dataset.angle) voir("#f-angle", b.dataset.angle);
    else voir("#f-region", b.dataset.region);
  });

  afficherStats();
  preparerRegions();
  afficherChrono();
  filtrer();
}

window.addEventListener("hashchange", () => {
  montrerPanneau();
  window.scrollTo(0, 0);
});
window.addEventListener("load", () => window.scrollTo(0, 0));
montrerPanneau();
demarrer();
