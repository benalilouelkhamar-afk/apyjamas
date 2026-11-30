# N&A — Boutique lingerie & Raqs Sharqi

Boutique en ligne pour [@n_apyjamas](https://www.instagram.com/n_apyjamas/) : nuisettes, pyjamas, robes de soirée et badlas de danse orientale.

- **frontend/** : React 19 + Vite + React Router (boutique + espace admin)
- **backend/** : API REST Express 5 + Knex (SQLite par défaut, PostgreSQL possible)

Paiement à la livraison, commande aussi possible sur WhatsApp.

> 🇲🇦 Guide en darija : [LIRE-MOI-DARIJA.md](LIRE-MOI-DARIJA.md)

## Démarrage rapide

Prérequis : **Node.js 22 ou plus**.

```bash
npm run install:all   # installe la racine, le backend et le frontend
npm run dev           # lance l'API (port 4000) et le site (port 5173)
```

Ouvrez http://localhost:5173. Pour l'admin, allez sur http://localhost:5173/admin avec `admin@na-store.ma` / `na2026` (changez le mot de passe dans Réglages).

Au premier lancement, la base `backend/data/boutique.db` est créée et remplie toute seule (catégories, 19 produits, code `BIENVENUE10`).

Vous pouvez aussi lancer chaque partie dans son propre terminal :

```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## Scripts (racine)

| Commande | Rôle |
|---|---|
| `npm run dev` | API + frontend en mode développement |
| `npm run build` | build de production du frontend (`frontend/dist`) |
| `npm start` | API en production ; elle sert aussi `frontend/dist` sur le même port |
| `npm test` | tests de l'API (node:test + supertest) |
| `npm run lint` | ESLint du frontend |
| `npm run db:reset` | remet la base à zéro avec les données de départ |

## Configuration

Copiez `backend/.env.example` en `backend/.env` :

- `PORT`, `CORS_ORIGIN`
- `JWT_SECRET` : obligatoire en production, une longue chaîne aléatoire
- `DB_CLIENT=better-sqlite3` + `DB_FILENAME`, `DB_CLIENT=mysql2` + `DB_HOST`/`DB_USER`/`DB_PASSWORD`/`DB_NAME`, ou `DB_CLIENT=pg` + `DATABASE_URL`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` : compte admin créé par le seed

Côté frontend, `frontend/.env.example` permet de changer l'adresse de l'API utilisée par le proxy Vite (`VITE_API_PROXY`).

## Base MySQL (phpMyAdmin, XAMPP, WAMP)

1. Dans phpMyAdmin, créez une base `na_boutique` (interclassement `utf8mb4_unicode_ci`).
2. Onglet **Importer** → choisissez `database/na_boutique.sql` → Exécuter.
3. Créez `backend/.env` :
   ```
   DB_CLIENT=mysql2
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=na_boutique
   JWT_SECRET=une-longue-chaine-aleatoire
   ```
4. `npm run dev` à la racine.

Sans import, le serveur crée aussi les tables et les données tout seul au premier démarrage, dans la base indiquée.

## Brancher le site sur WooCommerce (API REST)

Le site React peut lire les produits et créer les commandes directement dans WooCommerce.
L'API Express sert alors de pont : les clés WooCommerce restent sur le serveur.

1. WordPress : Réglages > Permaliens > « Titre de la publication » > Enregistrer.
2. WooCommerce > Réglages > Avancé > API REST > Ajouter une clé (droits **Lecture/Écriture**).
3. Dans `backend/.env` :
   ```
   DATA_SOURCE=woocommerce
   WC_URL=http://localhost/apyjamas
   WC_CONSUMER_KEY=ck_...
   WC_CONSUMER_SECRET=cs_...
   ```
4. `npm run dev`.

Ce qui passe par WooCommerce : catégories, produits (prix, promos, tailles, couleurs, photos, stock, badge),
codes promo, commandes (paiement à la livraison, variation choisie) et suivi de commande.
Les commandes se gèrent dans WooCommerce ; l'admin du site React renvoie vers WooCommerce.
Frais de livraison : Réglages du site (30 DH, offerte dès 299 DH par défaut).

En HTTPS les clés sont envoyées en authentification Basic ; en HTTP (XAMPP) la requête est signée en OAuth 1.0a,
comme l'exige WooCommerce. Un WordPress local (XAMPP) n'est pas joignable depuis Vercel : en ligne, il faut un WordPress hébergé.

## Structure

```
backend/
  src/
    config/        variables d'environnement
    db/            connexion Knex, migrations, seeds, données de départ
    middlewares/   auth JWT, validation zod, upload (multer), erreurs
    validators/    schémas zod
    services/      logique métier (produits, panier, commandes, stats…)
    controllers/   lecture de la requête → service → réponse
    routes/        routes publiques et routes /api/admin
    utils/
    app.js         création de l'application Express
    server.js      démarrage (migrations + seed auto)
  tests/
  uploads/         photos envoyées depuis l'admin

frontend/
  public/img/      photos des produits
  src/
    app/           App + providers
    routes/        routeur, route protégée
    layouts/       layout boutique, layout admin
    pages/shop/    accueil, boutique, fiche produit, panier, commande, suivi…
    pages/admin/   tableau de bord, commandes, produits, catégories, codes promo, clientes, réglages
    components/    ui, layout, product, cart, home, admin
    context/       réglages, panier, auth
    hooks/         useAsync, useCartQuote, useDebounce…
    services/      appels à l'API (http, catalogue, commandes, admin)
    constants/ utils/ styles/
```

## API

Publique (`/api`) :
- `GET /settings`, `GET /categories`
- `GET /products?cat=&q=&sort=`, `GET /products/:slug`
- `POST /cart/quote` : calcul du panier, de la remise et de la livraison
- `POST /orders` : passer une commande
- `GET /orders/track?ref=- `POST /orders/track` : suivi par référence + téléphonephone=` : suivi par référence + téléphone

Admin (`/api/admin`, jeton JWT) :
- `POST /login`, `GET /me`, `PUT /password`, `GET /stats`
- `GET|PATCH|DELETE /orders/:id`, `GET /customers`
- CRUD `/products`, `/categories`, `/coupons`, `POST /upload`
- `GET|PUT /settings`

## Mise en production

```bash
npm run install:all
npm run build
NODE_ENV=production JWT_SECRET=... npm start
```

Le site complet est alors servi sur le port de l'API (4000 par défaut).

## Maquette HTML

Les fichiers `.html`, `css/`, `js/` et `images/` à la racine sont la première maquette statique (sans serveur). Le dossier `wp-theme/` contient le thème WordPress / WooCommerce.

## Déploiement sur Vercel

Le fichier `vercel.json` configure tout : le frontend est construit dans `frontend/dist` et l'API Express tourne comme fonction serverless (`api/index.js`), sur le même domaine.

Variables d'environnement à définir dans Vercel (Settings → Environment Variables) :

- `JWT_SECRET` : une longue chaîne aléatoire
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` : compte admin créé au premier démarrage
- **Base de données** : sans configuration, l'API utilise SQLite dans `/tmp`, qui est **effacé régulièrement** par Vercel (commandes et modifications perdues). Pour un vrai site, ajoutez une base hébergée en ligne : MySQL (`DB_CLIENT=mysql2` + `DATABASE_URL=mysql://…`) ou Postgres (Neon, `DB_CLIENT=pg` + `DATABASE_URL`). Une base MySQL locale (XAMPP) n'est pas joignable depuis Vercel. Les tables et les produits de départ sont créés automatiquement.
- Les photos envoyées depuis l'admin sont aussi stockées dans `/tmp` sur Vercel : elles ne restent pas. Pour les garder, il faudra un stockage externe (Vercel Blob, Cloudinary…).
