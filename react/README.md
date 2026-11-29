# N&A — boutique en ligne (React + Node.js)

Boutique complète pour **N&A** (lingerie, nuisettes, badlas de danse orientale) :
site client en React, API Node/Express, base SQLite, et espace d'administration.

## Lancer le projet

Prérequis : **Node.js 22** ou plus récent (https://nodejs.org).

```bash
cd react
npm install
npm run dev
```

- Boutique : http://localhost:5173
- Administration : http://localhost:5173/admin
  - email : `admin@na-store.ma`
  - mot de passe : `na2026` (à changer dans Réglages)

Au premier lancement, la base `server/data/boutique.db` est créée et remplie avec les 4 catégories,
les 19 produits, un code promo `BIENVENUE10` et le compte admin.

### Version production (un seul serveur)
```bash
npm run build
npm start          # http://localhost:4000
```

### Repartir de zéro
```bash
npm run seed       # vide la base et remet les produits de départ
```

## Ce que fait la boutique
**Côté cliente**
- Accueil, boutique (filtres par catégorie, recherche, tri), fiche produit (couleur, taille, quantité, stock)
- Panier sauvegardé, code promo, frais de livraison / livraison offerte à partir d'un montant
- Commande avec paiement à la livraison (validation du numéro marocain), page de remerciement
- Suivi de commande (référence + téléphone)
- Commande ou demande de prix sur WhatsApp à chaque étape
- Pages Raqs Sharqi, Showroom, Contact + FAQ + vente en gros

**Côté admin**
- Tableau de bord : chiffre d'affaires, commandes à traiter, ventes sur 14 jours, meilleures ventes, stock bas
- Commandes : filtres par statut, recherche, export CSV, détail, changement de statut
  (l'annulation remet le stock), note interne, message WhatsApp prérempli à la cliente, impression
- Produits : création / modification / suppression, upload de photos (glisser-déposer, réordonner),
  tailles, couleurs, prix, prix barré, « prix sur WhatsApp », stock, badge, mise en ligne, coup de cœur
- Catégories, codes promo (% ou montant, minimum d'achat), liste des clientes
- Réglages : WhatsApp, Instagram, bandeau, frais de livraison, mot de passe admin

## Sécurité
- Les prix et le stock sont toujours recalculés côté serveur.
- Admin protégé par mot de passe chiffré (bcrypt) et jeton JWT (7 jours).
- Variables possibles : `PORT`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (au premier lancement), `DATA_DIR`.

## Structure
```
react/
  server/   API Express (index.js), base SQLite (db.js), données de départ (seed.js)
  client/   React + Vite : pages boutique (src/pages) et admin (src/pages/admin)
```
