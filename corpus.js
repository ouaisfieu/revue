// La Belgique vue d'ailleurs : pages calculées à partir du corpus (chiffres, citations).
// Tout est recalculé au chargement depuis data/*.json : rien à mettre à jour à la main.
// Ce fichier est chargé avant app.js, qui appelle enrichirCorpus() une fois les données prêtes.

const ACTEURS = [
  ["Le roi Philippe", /\broi\b|\bking\b|könig|koning|\bre filippo|\brey\b|\brei\b|kráľ|král|regele|monarch|βασιλι|國王|国王|kral\b|król/i],
  ["Bart De Wever", /de wever|de vever|ντε βέβερ|德韦弗|デウェ/i],
  ["Vooruit, Conner Rousseau", /vooruit|rousseau|socialistes flamands|flemish socialist|sociaux-démocrates flamands/i],
  ["MR, Georges-Louis Bouchez", /\bmr\b|bouchez|libéraux francophones|reformist|mouvement réformateur/i],
  ["Syndicats, grèves, manifestations", /syndicat|grève|strike|manifestation|protest|streik|sciopero|huelga/i],
  ["N-VA (le parti)", /n-va/i],
  ["Vlaams Belang", /vlaams belang/i],
  ["Les Engagés, Maxime Prévot", /engagés|prévot/i],
  ["Commission européenne", /commission européenne|european commission|commission prévoit|la commission/i],
  ["CD&V, Sammy Mahdi", /cd&v|mahdi/i],
  ["PTB", /\bptb\b|pvda|workers.? party/i],
];

const COMPARAISONS = [
  ["La France", /\bfrance\b|frankreich|\bfrancia\b|français(e)? (voisin|pente)/i],
  ["L'Italie", /\bitalie\b|\bitaly\b|meloni/i],
  ["La Grèce", /grèce|greece|griechenland|grèce du nord/i],
  ["Les records de 2010-2011 et 2019-2020", /\b541\b|\b652\b|2010-2011|sans gouvernement de plein exercice/i],
  ["L'Ukraine et les avoirs russes", /ukrain|kyiv|kiev|avoirs russes|russian assets|euroclear/i],
  ["L'Allemagne (taux, Bund)", /allemagne|germany|deutschland|\bbund\b/i],
  ["Les Pays-Bas", /pays-bas|netherlands|nederland|jetten/i],
  ["L'Espagne", /l'espagne|\bspain\b|españa/i],
  ["L'Autriche, la Roumanie, la Finlande", /autriche|roumanie|finlande/i],
];

function texteFiche(a) {
  return [a.titre, a.resume, a.cadrage, ...(a.citations || []).flatMap((c) => [c.texte, c.traduction])].join(" ");
}

function jours(debut, fin) {
  const res = [];
  const d = new Date(debut + "T12:00:00Z");
  const f = new Date(fin + "T12:00:00Z");
  while (d <= f) {
    res.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return res;
}

const dateCourte = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" });

// ---------- Rythme de la couverture : barres par jour ----------
function graphiqueJours() {
  const dates = etat.articles.map((a) => a.date).filter((d) => d >= "2026-11-01").sort();
  if (!dates.length) return;
  const fin = [dates[dates.length - 1], etat.meta?.mise_a_jour || ""].sort().pop();
  const liste = jours("2026-11-01", fin);
  const n = Object.fromEntries(liste.map((d) => [d, 0]));
  dates.forEach((d) => (n[d] = (n[d] || 0) + 1));
  const evts = {};
  etat.chrono.forEach((e) => (evts[e.date] = evts[e.date] ? evts[e.date] + " · " + e.titre : e.titre));
  const max = Math.max(...Object.values(n));
  const W = 900, H = 240, g = 36, b = 28, h = 10;
  const largeur = (W - g - h) / liste.length;
  const y = (v) => H - b - (v / max) * (H - b - 14);
  const pas = max > 40 ? 20 : max > 20 ? 10 : 5;
  let grille = "";
  for (let v = 0; v <= max; v += pas) {
    grille += `<line x1="${g}" x2="${W - h}" y1="${y(v)}" y2="${y(v)}" class="grille"/><text x="${g - 6}" y="${y(v) + 4}" class="axe" text-anchor="end">${v}</text>`;
  }
  let barres = "", cibles = "", etiquettes = "";
  liste.forEach((d, i) => {
    const x = g + i * largeur;
    const v = n[d];
    if (v) {
      const hb = H - b - y(v);
      const w = Math.max(largeur - 2, 2);
      barres += `<path class="barre-j" d="M${x + 1},${H - b} v${-(hb - Math.min(2, hb))} q0,-${Math.min(2, hb)} ${Math.min(2, w / 2)},-${Math.min(2, hb)} h${w - 2 * Math.min(2, w / 2)} q${Math.min(2, w / 2)},0 ${Math.min(2, w / 2)},${Math.min(2, hb)} V${H - b} Z"/>`;
    }
    if (evts[d]) etiquettes += `<circle cx="${x + largeur / 2}" cy="${H - b + 7}" r="2.5" class="evt"/>`;
    const info = `${dateCourte(d)} : ${v} article${v > 1 ? "s" : ""}${evts[d] ? " — " + evts[d] : ""}`;
    cibles += `<rect x="${x}" y="0" width="${largeur}" height="${H - b + 12}" class="cible" data-info="${echap(info)}" tabindex="-1"/>`;
    if (d.endsWith("-01") || d.endsWith("-15")) etiquettes += `<text x="${i === liste.length - 1 ? x + largeur : x}" y="${H - 4}" class="axe" text-anchor="${i === liste.length - 1 ? "end" : "start"}">${dateCourte(d)}</text>`;
  });
  const pics = Object.entries(n).filter(([, v]) => v >= max * 0.25).map(([d, v]) => {
    const i = liste.indexOf(d);
    return `<text x="${g + i * largeur + largeur / 2}" y="${y(v) - 4}" class="valeur" text-anchor="middle">${v}</text>`;
  }).join("");
  $("#c-jours").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Nombre d'articles étrangers par jour depuis le 1er novembre 2026">${grille}${barres}${pics}${etiquettes}${cibles}</svg>`;
  $("#c-jours-table").innerHTML = `<table class="tableau"><thead><tr><th>Jour</th><th>Articles</th><th>Événement</th></tr></thead><tbody>${liste
    .filter((d) => n[d] || evts[d])
    .map((d) => `<tr><td>${dateFr(d)}</td><td>${n[d]}</td><td>${echap(evts[d] || "")}</td></tr>`)
    .join("")}</tbody></table>`;
  const vides = liste.filter((d) => !n[d]).length;
  const top = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 2);
  $("#c-jours-lecture").innerHTML = `Deux pics concentrent l'essentiel : le <strong>${dateFr(top[0][0])}</strong> (${top[0][1]} articles) et le <strong>${dateFr(top[1][0])}</strong> (${top[1][1]}). Sur ${liste.length} jours, <strong>${vides} n'ont produit aucun article étranger</strong>. Les points sous l'axe marquent les jours de la chronologie.`;
}

// ---------- Barres horizontales simples ----------
function listeBarres(sel, paires, { total, cliquable } = {}) {
  const max = Math.max(...paires.map((p) => p[1]), 1);
  $(sel).innerHTML = paires
    .map(([nom, v, extra]) => {
      const pct = total ? ` <span class="petit">(${Math.round((v / total) * 100)} %)</span>` : "";
      const corps = `<span class="hb-nom">${echap(nom)}</span><span class="hb-piste"><span class="hb-barre" style="width:${(v / max) * 100}%"></span></span><span class="hb-val">${v}${pct}</span>`;
      if (cliquable && extra) {
        return `<details class="hb-ligne"><summary>${corps}</summary><ul class="hb-liste">${extra}</ul></details>`;
      }
      return `<div class="hb-ligne">${corps}</div>`;
    })
    .join("");
}

const compter = (cle) => {
  const c = {};
  etat.articles.forEach((a) => (c[cle(a)] = (c[cle(a)] || 0) + 1));
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
};

function lienArticle(a) {
  return `<li><a href="${echap(a.url)}" target="_blank" rel="noopener">${echap(a.media)}</a> <span class="petit">(${echap(a.pays)}, ${dateFr(a.date)})</span> : ${echap(a.titre)}</li>`;
}

function mentions(def) {
  return def
    .map(([nom, re]) => {
      const arts = etat.articles.filter((a) => re.test(texteFiche(a))).sort((a, b) => b.date.localeCompare(a.date));
      return [nom, arts.length, arts.map(lienArticle).join("")];
    })
    .filter((p) => p[1] > 0)
    .sort((a, b) => b[1] - a[1]);
}

// ---------- Carte de chaleur : angles par région ----------
function chaleurAngles() {
  const regs = compter(region).map((p) => p[0]);
  const angles = etat.angles.filter((g) => etat.articles.some((a) => (a.angles || []).includes(g.id)));
  const cell = (r, g) => {
    const arts = etat.articles.filter((a) => region(a) === r);
    const k = arts.filter((a) => (a.angles || []).includes(g.id)).length;
    return [k, arts.length ? k / arts.length : 0];
  };
  const pas = (p) => (p === 0 ? 0 : p < 0.2 ? 1 : p < 0.4 ? 2 : p < 0.6 ? 3 : p < 0.8 ? 4 : 5);
  $("#c-chaleur").innerHTML = `<table class="chaleur">
    <thead><tr><th>Région</th>${angles.map((g) => `<th><button type="button" class="lien-entete" data-angle="${g.id}">${echap(g.nom)}</button></th>`).join("")}</tr></thead>
    <tbody>${regs
      .map((r) => {
        const tot = etat.articles.filter((a) => region(a) === r).length;
        return `<tr><th><button type="button" class="lien-entete" data-region="${echap(r)}">${echap(r)}</button> <span class="petit">${tot}</span></th>${angles
          .map((g) => {
            const [k, p] = cell(r, g);
            return `<td class="niv-${pas(p)}" data-info="${echap(r)} — ${echap(g.nom)} : ${k} article${k > 1 ? "s" : ""} sur ${tot} (${Math.round(p * 100)} %)">${k ? Math.round(p * 100) + " %" : "·"}</td>`;
          })
          .join("")}</tr>`;
      })
      .join("")}</tbody></table>`;
}

// ---------- Mur de citations ----------
function toutesCitations() {
  return etat.articles
    .flatMap((a) => (a.citations || []).map((c) => ({ ...c, a })))
    .sort((x, y) => y.a.date.localeCompare(x.a.date));
}

function afficherCitations() {
  const q = $("#cq").value.trim().toLowerCase();
  const reg = $("#c-region").value;
  const ang = $("#c-angle").value;
  const res = toutesCitations()
    .filter((c) => !reg || region(c.a) === reg)
    .filter((c) => !ang || (c.a.angles || []).includes(ang))
    .filter((c) => !q || [c.texte, c.traduction, c.qui, c.a.media, c.a.pays].join(" ").toLowerCase().includes(q));
  $("#c-compte").textContent = `${res.length} citation${res.length > 1 ? "s" : ""}`;
  $("#c-mur").innerHTML = res
    .map((c) => {
      const fr = c.traduction || c.texte;
      const orig = c.traduction ? `<p class="cit-orig" lang="">${echap(c.texte)}</p>` : "";
      return `<figure class="cit">
        <blockquote>« ${echap(fr)} »</blockquote>${orig}
        <figcaption>${c.qui ? `<strong>${echap(c.qui)}</strong> · ` : ""}<a href="${echap(c.a.url)}" target="_blank" rel="noopener">${echap(c.a.media)}</a> · ${echap(c.a.pays)} · ${dateFr(c.a.date)}</figcaption>
      </figure>`;
    })
    .join("") || `<p class="vide">Aucune citation ne correspond.</p>`;
}

// ---------- Info-bulle partagée ----------
function bulle() {
  const tip = $("#bulle");
  document.addEventListener("pointermove", (ev) => {
    const t = ev.target.closest("[data-info]");
    if (!t) { tip.hidden = true; return; }
    tip.textContent = t.dataset.info;
    tip.hidden = false;
    const x = Math.min(ev.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
    tip.style.left = x + "px";
    tip.style.top = ev.clientY + 16 + "px";
  });
}

function enrichirCorpus() {
  const A = etat.articles;
  const cit = A.reduce((s, a) => s + (a.citations || []).length, 0);
  const analyses = A.filter((a) => a.type === "Analyse" || a.type === "Opinion").length;
  const depeches = A.filter((a) => a.type === "Dépêche").length;
  const tuiles = [
    [A.length, "articles"],
    [new Set(A.map((a) => a.media)).size, "médias"],
    [new Set(A.map((a) => a.pays)).size, "pays ou zones"],
    [new Set(A.map((a) => a.langue)).size, "langues"],
    [cit, "citations traduites"],
    [`${Math.round((depeches / A.length) * 100)} %`, "de dépêches d'agence"],
    [analyses, "analyses et opinions"],
  ];
  $("#c-tuiles").innerHTML = tuiles.map(([v, l]) => `<div class="tuile"><span class="tuile-v">${v}</span><span class="tuile-l">${l}</span></div>`).join("");

  graphiqueJours();
  chaleurAngles();
  listeBarres("#c-acteurs", mentions(ACTEURS), { total: A.length, cliquable: true });
  listeBarres("#c-comparaisons", mentions(COMPARAISONS), { total: A.length, cliquable: true });
  listeBarres("#c-langues", compter((a) => a.langue));
  listeBarres("#c-types", compter((a) => a.type), { total: A.length });
  listeBarres("#c-medias", compter((a) => a.media.replace(/ \(.*\)$/, "")).filter((p) => p[1] > 1).slice(0, 12));

  remplirSelect("#c-region", A.map(region));
  etat.angles.forEach((g) => {
    const o = document.createElement("option");
    o.value = g.id;
    o.textContent = g.nom;
    $("#c-angle").appendChild(o);
  });
  $("#c-filtres").addEventListener("input", afficherCitations);
  afficherCitations();
  bulle();
}
