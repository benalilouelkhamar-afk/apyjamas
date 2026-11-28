/* N&A — logique du site (sans framework) */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const page = document.body.dataset.page || "";

  /* ---------- icônes ---------- */
  const ICO = {
    couronne: '<svg viewBox="0 0 44 28" fill="currentColor" aria-hidden="true"><path d="M3 24h38v3H3zM4 22 1 6l11 8 10-13 10 13 11-8-3 16z"/><circle cx="1.5" cy="5" r="1.6"/><circle cx="22" cy="1.6" r="1.6"/><circle cx="42.5" cy="5" r="1.6"/></svg>',
    sac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
    camion: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 8h17v14H2zM19 13h6l4 5v4h-10z"/><circle cx="8" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg>',
    main: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M10 17V7a2 2 0 0 1 4 0v8M14 14V5a2 2 0 0 1 4 0v9M18 14V7a2 2 0 0 1 4 0v9M22 15v-3a2 2 0 0 1 4 0v6c0 6-4 10-9 10s-8-3-10-7l-3-5a2 2 0 0 1 3.4-2L10 18"/></svg>',
    discret: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="9" width="24" height="17"/><path d="m4 9 12 9 12-9"/></svg>',
    paiement: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="8" width="26" height="17" rx="1"/><circle cx="16" cy="16.5" r="3.5"/><path d="M7 12h2M23 21h2"/></svg>'
  };
  const logo = (petit = "Lingerie & Belly Dance") =>
    `<a href="index.html" class="logo" aria-label="N&A accueil">${ICO.couronne}<b>N&amp;A</b><small>${petit}</small></a>`;

  /* ---------- outils ---------- */
  const fmt = (n) => n.toLocaleString("fr-MA") + " " + BOUTIQUE.devise;
  const waLien = (texte) => `https://wa.me/${BOUTIQUE.whatsapp}?text=${encodeURIComponent(texte)}`;
  const catNom = (id) => (CATEGORIES.find((c) => c.id === id) || {}).nom || "";
  const parId = (id) => PRODUITS.find((p) => p.id === id);
  const prixHTML = (p) => {
    if (p.prix == null) return `<div class="prix"><span class="devis">Prix sur WhatsApp</span></div>`;
    return p.ancienPrix
      ? `<div class="prix"><span class="promo">${fmt(p.prix)}</span><s>${fmt(p.ancienPrix)}</s></div>`
      : `<div class="prix"><span>${fmt(p.prix)}</span></div>`;
  };
  const badgeHTML = (b) => {
    if (!b) return "";
    const cls = b === "Promo" ? "badge--promo" : b === "Fait main" ? "badge--main" : "";
    return `<span class="badge ${cls}">${b}</span>`;
  };

  /* ---------- panier (localStorage) ---------- */
  const CLE = "na_panier";
  const lirePanier = () => { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch { return []; } };
  const ecrirePanier = (p) => { localStorage.setItem(CLE, JSON.stringify(p)); majCompteur(); };
  function ajouter(id, taille, couleur, qte = 1) {
    const p = parId(id); if (!p) return;
    const panier = lirePanier();
    taille = taille || p.tailles[0]; couleur = couleur || p.couleurs[0];
    const l = panier.find((x) => x.id === id && x.taille === taille && x.couleur === couleur);
    l ? (l.qte += qte) : panier.push({ id, taille, couleur, qte });
    ecrirePanier(panier);
    toast(`« ${p.nom} » ajouté au panier`);
  }
  function majCompteur() {
    const n = lirePanier().reduce((s, l) => s + l.qte, 0);
    $$(".panier-btn i").forEach((i) => { i.textContent = n; i.style.display = n ? "grid" : "none"; });
  }
  function toast(msg) {
    let t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("vu"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("vu"), 2600);
  }

  /* ---------- entête / pied communs ---------- */
  function cadre() {
    const liens = [
      ["boutique.html", "Boutique", "boutique"],
      ["boutique.html?cat=nuit", "Nuit", "nuit"],
      ["raqs-sharqi.html", "Raqs Sharqi", "raqs"],
      ["showroom.html", "Le showroom", "showroom"],
      ["contact.html", "Contact", "contact"]
    ];
    const cat = new URLSearchParams(location.search).get("cat");
    const actif = (k) => (k === page && !(k === "boutique" && cat === "nuit")) || (k === "nuit" && cat === "nuit") ? "actif" : "";
    const bandeau = ["Livraison partout au Maroc", "Paiement à la livraison", "Emballage discret", "Commandes en gros sur WhatsApp", "Badlas brodées à la main"];
    document.body.insertAdjacentHTML("afterbegin", `
      <div class="bandeau"><div class="bandeau__piste">${[...bandeau, ...bandeau].map((t) => `<span>${t}</span>`).join("")}</div></div>
      <header class="entete"><div class="wrap">
        <nav class="nav" id="nav">${liens.map(([h, t, k]) => `<a href="${h}" class="${actif(k)}">${t}</a>`).join("")}</nav>
        <button class="burger" aria-label="Menu" aria-controls="nav"><span></span><span></span><span></span></button>
        ${logo()}
        <div class="outils">
          <a class="cache-m" href="${BOUTIQUE.instagram}" target="_blank" rel="noopener">Instagram</a>
          <a href="panier.html" class="panier-btn" aria-label="Panier">${ICO.sac}<span class="cache-m">Panier</span><i>0</i></a>
        </div>
      </div></header>`);
    document.body.insertAdjacentHTML("beforeend", `
      <footer class="pied"><div class="wrap">
        <div class="pied__haut">
          <div>${logo()}<p style="margin-top:1.2rem;max-width:300px">Lingerie, nuisettes et tenues de danse orientale. ${BOUTIQUE.slogan}.</p>
            <p class="ar" style="margin-top:.8rem;color:var(--or)">دلّعي راسك 👑</p></div>
          <div><h4>Collections</h4><ul>${CATEGORIES.map((c) => `<li><a href="boutique.html?cat=${c.id}">${c.nom}</a></li>`).join("")}</ul></div>
          <div><h4>Aide</h4><ul><li><a href="contact.html#faq">Livraison & paiement</a></li><li><a href="contact.html#faq">Guide des tailles</a></li><li><a href="contact.html#gros">Vente en gros</a></li><li><a href="showroom.html">Notre showroom</a></li></ul></div>
          <div><h4>Nous écrire</h4><ul><li><a href="${waLien("Salam N&A 👋")}" target="_blank" rel="noopener">WhatsApp ${BOUTIQUE.whatsappAffiche}</a></li><li><a href="${BOUTIQUE.instagram}" target="_blank" rel="noopener">@n_apyjamas</a></li><li>${BOUTIQUE.livraison} 🇲🇦</li></ul></div>
        </div>
        <div class="pied__bas"><span>© ${new Date().getFullYear()} N&A Store — tous droits réservés</span><span>Maquette réalisée pour N&A</span></div>
      </div></footer>
      <a class="wa-flottant" href="${waLien("Salam N&A, je voudrais une information 🙂")}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICO.wa}</a>`);
    $(".burger").addEventListener("click", () => $("#nav").classList.toggle("ouvert"));
    majCompteur();
  }

  /* ---------- carte produit ---------- */
  function carte(p) {
    const [a, b] = p.images;
    const ajout = p.prix == null
      ? `<a class="carte__ajout" href="produit.html?id=${p.id}" style="text-align:center">Voir la pièce</a>`
      : `<button class="carte__ajout" data-ajout="${p.id}">Ajouter au panier</button>`;
    return `<article class="carte revele"><div class="carte__media">
      <a href="produit.html?id=${p.id}" class="carte__img">${badgeHTML(p.badge)}
        <img src="${a}" alt="${p.nom}" loading="lazy">${b ? `<img src="${b}" alt="" loading="lazy">` : ""}</a>
      ${ajout}</div>
      <div class="carte__info"><span class="cat">${catNom(p.categorie)}</span>
        <h3><a href="produit.html?id=${p.id}">${p.nom}</a></h3>${prixHTML(p)}
        ${p.couleurs.length > 1 ? `<div class="pastilles"><span>${p.couleurs.length} couleurs</span></div>` : ""}
      </div></article>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ajout]");
    if (b) { e.preventDefault(); ajouter(b.dataset.ajout); }
  });

  /* ---------- pages ---------- */
  function accueil() {
    $("#univers").innerHTML = CATEGORIES.map((c) => `
      <a href="boutique.html?cat=${c.id}" class="revele"><img src="${c.image}" alt="${c.nom}" loading="lazy">
        <div class="legende"><span class="ar">${c.ar}</span><h3>${c.nom}</h3><p>${c.texte}</p></div></a>`).join("");
    const choix = ["peignoir-tulle-blanc", "robe-lacets-bordeaux", "nuisette-dentelle-ivoire", "badla-saidi-bordeaux"];
    $("#coups-de-coeur").innerHTML = choix.map((id) => carte(parId(id))).join("");
    const soirees = ["robe-voile-noire", "robe-leopard-franges", "robe-noire-dos-nu", "robe-sable-asymetrique"];
    $("#nouveautes").innerHTML = soirees.map((id) => carte(parId(id))).join("");
    const mos = ["badla-perles-ivoire", "robe-voile-noire", "babydoll-plumes", "badla-ciel-or", "robe-leopard-franges", "badla-rouge-cristal"];
    $("#mosaique").innerHTML = mos.map((id) => `<a href="${BOUTIQUE.instagram}" target="_blank" rel="noopener"><img src="${parId(id).images[0]}" alt="" loading="lazy"></a>`).join("");
  }

  function boutique() {
    const params = new URLSearchParams(location.search);
    let cat = params.get("cat") || "tout";
    let tri = "defaut";
    const titres = { tout: ["La <em>boutique</em>", "كل المنتجات"], nuit: ["Nuisettes <em>&amp;</em> pyjamas", "ملابس النوم"], soiree: ["Robes de <em>soirée</em>", "فساتين السهرة"], raqs: ["Badla <em>Raqs Sharqi</em>", "بدلات الرقص الشرقي"], saidi: ["Badla <em>Saïdi</em>", "البدلة الصعيدية"] };
    const boutons = [["tout", "Tout"], ...CATEGORIES.map((c) => [c.id, c.nom])];
    $("#cats").innerHTML = boutons.map(([id, n]) => `<button data-cat="${id}">${n}</button>`).join("");
    function rendu() {
      $$("#cats button").forEach((b) => b.classList.toggle("actif", b.dataset.cat === cat));
      const [t, ar] = titres[cat] || titres.tout; $("#titre-page").innerHTML = t; $("#titre-ar").textContent = ar;
      let liste = PRODUITS.filter((p) => cat === "tout" || p.categorie === cat);
      if (tri === "asc") liste = [...liste].sort((a, b) => (a.prix ?? 1e9) - (b.prix ?? 1e9));
      if (tri === "desc") liste = [...liste].sort((a, b) => (b.prix ?? 0) - (a.prix ?? 0));
      $("#produits").innerHTML = liste.map(carte).join("");
      $("#compte").textContent = `${liste.length} pièce${liste.length > 1 ? "s" : ""}`;
      revele();
    }
    $("#cats").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      cat = b.dataset.cat; history.replaceState(null, "", cat === "tout" ? "boutique.html" : `boutique.html?cat=${cat}`); rendu();
    });
    $("#tri").addEventListener("change", (e) => { tri = e.target.value; rendu(); });
    rendu();
  }

  function produit() {
    const p = parId(new URLSearchParams(location.search).get("id")) || PRODUITS[0];
    document.title = `${p.nom} — N&A`;
    let taille = p.tailles[0], couleur = p.couleurs[0], img = 0;
    const surDevis = p.prix == null;
    $("#fiche").innerHTML = `
      <div class="galerie">
        <div class="galerie__mini">${p.images.map((s, i) => `<button data-i="${i}" class="${i ? "" : "actif"}"><img src="${s}" alt=""></button>`).join("")}</div>
        <div class="galerie__grande"><img id="grande" src="${p.images[0]}" alt="${p.nom}"></div>
      </div>
      <div class="fiche__info">
        <p class="fil"><a href="boutique.html">Boutique</a> / <a href="boutique.html?cat=${p.categorie}">${catNom(p.categorie)}</a></p>
        <span class="cat">${p.badge || catNom(p.categorie)}</span>
        <h1>${p.nom}</h1>${prixHTML(p)}
        <p class="desc">${p.description}</p>
        <div class="option"><h4>Couleur — <span id="c-choisie">${couleur}</span></h4><div class="choix" id="couleurs">${p.couleurs.map((c, i) => `<button class="${i ? "" : "actif"}">${c}</button>`).join("")}</div></div>
        <div class="option"><h4>Taille</h4><div class="choix" id="tailles">${p.tailles.map((t, i) => `<button class="${i ? "" : "actif"}">${t}</button>`).join("")}</div></div>
        ${surDevis ? "" : `<div class="option"><h4>Quantité</h4><div class="qte"><button data-q="-1">−</button><input id="qte" value="1" inputmode="numeric"><button data-q="1">+</button></div></div>`}
        <div class="fiche__actions">
          ${surDevis ? "" : `<button class="btn btn--noir" id="ajouter">Ajouter au panier</button>`}
          <a class="btn btn--wa" id="wa-direct" target="_blank" rel="noopener">${ICO.wa} ${surDevis ? "Demander le prix sur WhatsApp" : "Commander directement sur WhatsApp"}</a>
        </div>
        <div class="accordeon">
          <details open><summary>Livraison</summary><p>Livraison partout au Maroc, paiement à la livraison. Colis neutre et discret, sans mention du contenu.</p></details>
          <details><summary>Tailles</summary><p>Nos modèles taillent normalement. En cas de doute, envoyez-nous votre taille habituelle et votre poids sur WhatsApp : on vous conseille avant l'envoi.</p></details>
          <details><summary>Échange</summary><p>Pour des raisons d'hygiène, la lingerie et les nuisettes ne sont ni reprises ni échangées. Vérifiez la taille avec nous avant de commander.</p></details>
        </div>
      </div>`;
    const majWA = () => {
      const q = surDevis ? 1 : parseInt($("#qte").value) || 1;
      $("#wa-direct").href = waLien(`Salam N&A 👋\nJe voudrais commander :\n• ${p.nom}\n  Couleur : ${couleur} — Taille : ${taille} — Qté : ${q}\n${surDevis ? "Quel est le prix svp ?" : "Prix : " + fmt(p.prix * q)}`);
    };
    const groupe = (sel, cb) => $(sel).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      $$(sel + " button").forEach((x) => x.classList.toggle("actif", x === b)); cb(b.textContent); majWA();
    });
    groupe("#couleurs", (v) => { couleur = v; $("#c-choisie").textContent = v; });
    groupe("#tailles", (v) => (taille = v));
    $(".galerie__mini").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      $$(".galerie__mini button").forEach((x) => x.classList.toggle("actif", x === b));
      $("#grande").src = p.images[+b.dataset.i];
    });
    if (!surDevis) {
      $(".qte").addEventListener("click", (e) => {
        const b = e.target.closest("[data-q]"); if (!b) return;
        $("#qte").value = Math.max(1, (parseInt($("#qte").value) || 1) + +b.dataset.q); majWA();
      });
      $("#ajouter").addEventListener("click", () => ajouter(p.id, taille, couleur, parseInt($("#qte").value) || 1));
    }
    majWA();
    const autres = PRODUITS.filter((x) => x.categorie === p.categorie && x.id !== p.id).slice(0, 4);
    $("#similaires").innerHTML = autres.map(carte).join("");
  }

  function panier() {
    const zone = $("#panier");
    function rendu() {
      const lignes = lirePanier().filter((l) => parId(l.id));
      if (!lignes.length) {
        zone.innerHTML = `<div class="vide" style="grid-column:1/-1"><h2>Votre panier est vide</h2><p style="color:var(--gris);margin-bottom:2rem">Les plus belles pièces vous attendent.</p><a href="boutique.html" class="btn btn--noir">Voir la boutique</a></div>`;
        return;
      }
      const total = lignes.reduce((s, l) => s + parId(l.id).prix * l.qte, 0);
      zone.innerHTML = `
        <div>${lignes.map((l, i) => { const p = parId(l.id); return `
          <div class="ligne-panier"><img src="${p.images[0]}" alt="">
            <div><h3>${p.nom}</h3><small>${l.couleur} · ${l.taille} · Qté ${l.qte}</small><br><button class="suppr" data-suppr="${i}">Retirer</button></div>
            <div class="px">${fmt(p.prix * l.qte)}</div></div>`; }).join("")}</div>
        <aside class="recap"><h2>Récapitulatif</h2>
          <div class="l"><span>Sous-total</span><span>${fmt(total)}</span></div>
          <div class="l"><span>Livraison</span><span>Offerte</span></div>
          <div class="l total"><span>Total à payer à la livraison</span><span>${fmt(total)}</span></div>
          <form class="form" id="commande">
            <label>Nom complet<input name="nom" required></label>
            <label>Téléphone<input name="tel" type="tel" required placeholder="06 ..."></label>
            <label>Ville<input name="ville" required></label>
            <label>Adresse<textarea name="adresse" rows="2" required></textarea></label>
            <button class="btn btn--wa" style="justify-content:center">${ICO.wa} Envoyer la commande sur WhatsApp</button>
            <small style="color:var(--gris)">Votre commande s'ouvre dans WhatsApp, prête à envoyer. On vous confirme dans la journée.</small>
          </form></aside>`;
      $$("[data-suppr]").forEach((b) => b.addEventListener("click", () => {
        const p = lirePanier(); p.splice(+b.dataset.suppr, 1); ecrirePanier(p); rendu();
      }));
      $("#commande").addEventListener("submit", (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const txt = `Salam N&A 👋 Nouvelle commande :\n\n${lignes.map((l) => { const p = parId(l.id); return `• ${p.nom} (${l.couleur}, ${l.taille}) x${l.qte} — ${fmt(p.prix * l.qte)}`; }).join("\n")}\n\nTotal : ${fmt(total)}\n\nNom : ${f.get("nom")}\nTél : ${f.get("tel")}\nVille : ${f.get("ville")}\nAdresse : ${f.get("adresse")}`;
        window.open(waLien(txt), "_blank");
      });
    }
    rendu();
  }

  function raqs() {
    $("#raqs-grille").innerHTML = PRODUITS.filter((p) => p.categorie === "raqs" || p.categorie === "saidi").map(carte).join("");
  }

  function contact() {
    $("#form-contact").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      window.open(waLien(`Salam N&A, je suis ${f.get("nom")} (${f.get("ville")}).\n${f.get("message")}`), "_blank");
    });
    $$("[data-wa]").forEach((a) => (a.href = waLien(a.dataset.wa)));
  }

  /* ---------- apparition au défilement ---------- */
  let obs;
  function revele() {
    obs = obs || new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); } }), { threshold: .12 });
    $$(".revele:not(.vu)").forEach((el) => obs.observe(el));
  }

  cadre();
  ({ accueil, boutique, produit, panier, raqs, contact }[page] || (() => {}))();
  $$("[data-wa]").forEach((a) => (a.href = waLien(a.dataset.wa)));
  revele();
})();
