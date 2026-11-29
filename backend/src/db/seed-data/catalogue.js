/* Données de départ reprises de la page Instagram N&A */
/* =========================================================
   N&A — Lingerie, Nuit & Raqs Sharqi
   Toutes les données de la boutique sont ici.
   Modifiez prix, tailles, photos sans toucher au reste du code.
   ========================================================= */

const _BOUTIQUE = {
  nom: "N&A",
  slogan: "Sexy · Confortable · Abordable",
  instagram: "https://www.instagram.com/n_apyjamas/",
  whatsapp: "212660700499",          // format international, sans + ni espaces
  whatsappAffiche: "+212 660-700499",
  livraison: "Livraison partout au Maroc",
  livraisonGratuiteDes: 0,           // 0 = livraison offerte sur toutes les commandes
  devise: "DH"
};

export const CATEGORIES = [
  { id: "nuit",   nom: "Nuisettes & Pyjamas", ar: "ملابس النوم",   image: "images/produits/nuisette-dentelle-ivoire.webp",
    texte: "Dentelle, satin et tulle pour des nuits douces." },
  { id: "soiree", nom: "Robes de soirée",     ar: "فساتين السهرة", image: "images/produits/robe-lacets-bordeaux.webp",
    texte: "Coupes près du corps, fentes et lacets." },
  { id: "raqs",   nom: "Badla Raqs Sharqi",   ar: "بدلات الرقص",   image: "images/produits/badla-perles-ivoire.webp",
    texte: "Brodées main : perles, cristal et pièces dorées." },
  { id: "saidi",  nom: "Badla Saïdi",         ar: "البدلة الصعيدية", image: "images/produits/badla-saidi-bordeaux.webp",
    texte: "La rayée lamée, « محبوبة الجماهير »." }
];

/*  prix: en DH — ancienPrix: null si pas de promo
    badge: "Nouveau" | "Promo" | "Best-seller" | "Fait main" | null
    prix: null => « Prix sur WhatsApp »                               */
export const PRODUITS = [
  /* ---------- NUIT ---------- */
  { id: "peignoir-tulle-blanc", nom: "Ensemble Mariée — satin & tulle brodé", categorie: "nuit",
    prix: 349, ancienPrix: 420, badge: "Best-seller",
    tailles: ["S", "M", "L", "XL"], couleurs: ["Blanc"],
    images: ["images/produits/peignoir-tulle-blanc.webp"],
    description: "Nuisette en satin blanc sous un long peignoir en tulle, manches évasées et broderies florales en relief. La pièce que nos clientes choisissent pour leur nuit de noces." },

  { id: "nuisette-dentelle-ivoire", nom: "Nuisette dentelle ivoire + peignoir", categorie: "nuit",
    prix: 249, ancienPrix: null, badge: "Nouveau",
    tailles: ["M", "L", "XL", "XXL"], couleurs: ["Ivoire"],
    images: ["images/produits/nuisette-dentelle-ivoire.webp"],
    description: "Dentelle ajourée sur fond satin, petit nœud au décolleté et peignoir assorti à porter ouvert. Taille généreuse, tombe joliment sur les formes." },

  { id: "nuisette-fleurie", nom: "Nuisette fleurie « Warda »", categorie: "nuit",
    prix: 199, ancienPrix: null, badge: null,
    tailles: ["S", "M", "L"], couleurs: ["Blanc fleuri"],
    images: ["images/produits/nuisette-fleurie.webp"],
    description: "Jersey doux imprimé de petites roses, bordures en dentelle et ruban rose sous la poitrine. Confortable du soir au matin." },

  { id: "babydoll-plumes", nom: "Babydoll voile & plumes", categorie: "nuit",
    prix: 249, ancienPrix: 299, badge: "Promo",
    tailles: ["S", "M", "L", "XL"], couleurs: ["Bordeaux", "Blanc", "Noir"],
    images: ["images/produits/babydoll-plumes.webp"],
    description: "Voile transparent, bonnets froncés et finitions plumes au bas et au décolleté. Existe en trois couleurs." },

  /* ---------- SOIRÉE ---------- */
  { id: "robe-voile-noire", nom: "Robe longue voile noir, dos plongeant", categorie: "soiree",
    prix: 299, ancienPrix: null, badge: "Nouveau",
    tailles: ["S", "M", "L", "XL"], couleurs: ["Noir"],
    images: ["images/produits/robe-voile-noire.webp"],
    description: "Mousseline noire, manches papillon volantées, lacets croisés au décolleté et fente haute. Le dos est en voile transparent." },

  { id: "robe-lacets-bordeaux", nom: "Robe lacets bordeaux", categorie: "soiree",
    prix: 299, ancienPrix: null, badge: "Best-seller",
    tailles: ["S", "M", "L"], couleurs: ["Bordeaux", "Noir"],
    images: ["images/produits/robe-lacets-bordeaux.webp", "images/produits/robe-lacets-noire.webp"],
    description: "Maille stretch manches longues, laçage devant et sur les côtés, fente latérale. Disponible en bordeaux et en noir." },

  { id: "robe-leopard-franges", nom: "Robe léopard à franges", categorie: "soiree",
    prix: 199, ancienPrix: null, badge: null,
    tailles: ["M", "L", "XL"], couleurs: ["Léopard"],
    images: ["images/produits/robe-leopard-franges.webp"],
    description: "Imprimé léopard, bretelles à nouer, dos lacé et ourlet à franges qui bouge à chaque pas." },

  { id: "robe-noire-dos-nu", nom: "Robe sirène dos ouvert", categorie: "soiree",
    prix: 249, ancienPrix: null, badge: null,
    tailles: ["S", "M", "L"], couleurs: ["Noir"],
    images: ["images/produits/robe-noire-dos-nu.webp"],
    description: "Longue robe ajustée, bretelles fines, dos découvert et rangée de boutons dorés sur la fente." },

  { id: "robe-sable-asymetrique", nom: "Robe sable liseré noir", categorie: "soiree",
    prix: 249, ancienPrix: null, badge: null,
    tailles: ["S", "M", "L"], couleurs: ["Sable"],
    images: ["images/produits/robe-sable-asymetrique.webp"],
    description: "Une épaule, découpes graphiques soulignées de noir et fente asymétrique." },

  { id: "robe-rose-fendue", nom: "Robe rose fendue", categorie: "soiree",
    prix: 199, ancienPrix: 249, badge: "Promo",
    tailles: ["S", "M", "L"], couleurs: ["Rose"],
    images: ["images/produits/robe-rose-fendue.webp"],
    description: "Maille côtelée rose bonbon, bretelles fines et double fente devant." },

  /* ---------- RAQS SHARQI ---------- */
  { id: "badla-perles-ivoire", nom: "Badla perles ivoire — Professional", categorie: "raqs",
    prix: null, ancienPrix: null, badge: "Fait main",
    tailles: ["Sur mesure"], couleurs: ["Ivoire & argent"],
    images: ["images/produits/badla-perles-ivoire.webp", "images/produits/badla-perles-ivoire-2.webp"],
    description: "Soutien-gorge et ceinture entièrement rebrodés de perles et cristaux en cascade, jupe en voile ivoire double fente. Pièce de scène, faite à la main." },

  { id: "badla-ivoire-pieces", nom: "Badla blanche aux pièces dorées", categorie: "raqs",
    prix: 499, ancienPrix: null, badge: "Nouveau",
    tailles: ["Standard"], couleurs: ["Blanc & or"],
    images: ["images/produits/badla-ivoire-pieces.webp"],
    description: "Haut brodé de sequins or, jupe sirène fendue, manches en tulle et pluie de pièces dorées sur les fentes." },

  { id: "badla-rouge-cristal", nom: "Badla rouge cristal", categorie: "raqs",
    prix: null, ancienPrix: null, badge: "Fait main",
    tailles: ["Sur mesure"], couleurs: ["Rouge & or"],
    images: ["images/produits/badla-rouge-cristal.webp"],
    description: "Robe de danse rebrodée de perles rouges et dorées, découpe au ventre et fente profonde. Pour la scène et les grandes soirées." },

  { id: "badla-ciel-or", nom: "Badla bleu ciel & or", categorie: "raqs",
    prix: 399, ancienPrix: null, badge: null,
    tailles: ["Standard"], couleurs: ["Bleu ciel & or"],
    images: ["images/produits/badla-ciel-or.webp"],
    description: "Soutien-gorge à pampilles de pièces, ceinture à chaînettes, jarretière assortie et jupe voile bleu ciel." },

  { id: "badla-bleu-or", nom: "Badla bleu roi franges or", categorie: "raqs",
    prix: 399, ancienPrix: null, badge: null,
    tailles: ["Standard"], couleurs: ["Bleu roi & or"],
    images: ["images/produits/badla-bleu-or.webp"],
    description: "Franges perlées dorées sur haut et ceinture, jupe bleu roi. Un classique qui brille sous la lumière." },

  { id: "badla-duo-rose-ciel", nom: "Badla brodée — fuchsia ou ciel", categorie: "raqs",
    prix: 449, ancienPrix: null, badge: null,
    tailles: ["Standard"], couleurs: ["Fuchsia", "Bleu ciel"],
    images: ["images/produits/badla-duo-rose-ciel.webp", "images/produits/badla-vitrine-duo.webp"],
    description: "Haut et ceinture brodés or à franges, jupe en voile fluide. Choisissez votre couleur." },

  { id: "badla-duo-bleu-fuchsia", nom: "Badla franges dorées — bleu ou fuchsia", categorie: "raqs",
    prix: 399, ancienPrix: null, badge: null,
    tailles: ["Standard"], couleurs: ["Bleu roi", "Fuchsia"],
    images: ["images/produits/badla-duo-bleu-fuchsia.webp"],
    description: "Le modèle « à franges » qui a fait le tour de nos stories, en deux couleurs vives." },

  { id: "badla-voile-blanc", nom: "Abaya de danse blanche, ceinture bordeaux", categorie: "raqs",
    prix: 349, ancienPrix: null, badge: null,
    tailles: ["Standard"], couleurs: ["Blanc & bordeaux"],
    images: ["images/produits/badla-voile-blanc.webp"],
    description: "Longue robe en voile blanc et ceinture à volants de sequins bordeaux, collier plastron assorti." },

  /* ---------- SAÏDI ---------- */
  { id: "badla-saidi-bordeaux", nom: "Badla Saïdi rayée lamée", categorie: "saidi",
    prix: 299, ancienPrix: 349, badge: "Best-seller",
    tailles: ["Standard"], couleurs: ["Bordeaux", "Bleu nuit", "Noir & or", "Rose poudré"],
    images: ["images/produits/badla-saidi-bordeaux.webp", "images/boutique/vitrine-saidi.webp"],
    description: "Robe rayée lamée or, ceinture à volants de sequins et plastron de pièces. « محبوبة الجماهير » revient — livraison offerte." }
];
