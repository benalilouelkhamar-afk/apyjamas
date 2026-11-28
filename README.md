# N&A — site vitrine & boutique (maquette)

Site multi-pages en HTML / CSS / JS pur pour la page Instagram [@n_apyjamas](https://www.instagram.com/n_apyjamas/) : lingerie, nuisettes, robes de soirée et badlas de danse orientale.

Ouvrez `index.html` dans un navigateur (ou servez le dossier avec n'importe quel serveur statique).

## Pages
- `index.html` — accueil (vitrine, univers, coups de cœur, collection Raqs Sharqi, Instagram)
- `boutique.html` — catalogue avec filtres (`?cat=nuit|soiree|raqs|saidi`) et tri
- `produit.html?id=...` — fiche produit (couleur, taille, quantité, commande WhatsApp)
- `raqs-sharqi.html` — collection danse orientale
- `showroom.html` — histoire & showroom
- `contact.html` — contact, FAQ, vente en gros
- `panier.html` — panier (localStorage) envoyé en commande sur WhatsApp
- `404.html`

## Modifier le contenu
Tout est dans `js/data.js` : numéro WhatsApp, catégories, produits (nom, prix, ancien prix, badge, tailles, couleurs, photos, description). `prix: null` affiche « Prix sur WhatsApp ».

Les prix sont repris des publications Instagram quand ils y figurent ; les autres sont indicatifs et à confirmer avec la boutique.

## Photos
Toutes les photos viennent de la page Instagram de N&A (`images/`), converties en WebP.
