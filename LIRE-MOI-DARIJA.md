# N&A — kifach tkhdem b l projet f PC dyalek

## Chno khass
- **Node.js 22** wla kter: https://nodejs.org (khtar LTS)
- **VS Code**
- (ila bghiti WooCommerce) XAMPP + WordPress + WooCommerce

## 1. Fte7 l projet
1. Fokk l zip f chi dossier (bhal `Documents/apyjamas`).
2. VS Code → File → Open Folder → khtar dossier `apyjamas`.
3. Fte7 terminal: Terminal → New Terminal.

## 2. Installi o lanci
```
npm run install:all
npm run dev
```
- Site: http://localhost:5173
- Admin: http://localhost:5173/admin → `admin@na-store.ma` / `na2026`
- API: http://localhost:4000/api

F l bdya kaykhdem b base SQLite (fichier `backend/data/boutique.db`), katsawb rasha bo7dha. Ma khassek ta 7aja.

## 3. Fichier .env
Nsakh `backend/.env.example` → `backend/.env` o beddel li bghiti. Fichier `.env` ma kaytla3ch l GitHub (fih les mots de passe).

## 4. Rbet m3a WordPress / WooCommerce (mn ba3d)
1. WordPress: Réglages → Permaliens → "Titre de la publication" → Enregistrer.
2. WooCommerce → Réglages → Avancé → API REST → Ajouter une clé → droits **Lecture/Écriture**.
3. F `backend/.env` zid:
```
DATA_SOURCE=woocommerce
WC_URL=http://localhost/apyjamas
WC_CONSUMER_KEY=ck_...
WC_CONSUMER_SECRET=cs_...
```
4. 3awed `npm run dev`. Daba les produits o les commandes kayjiw mn WooCommerce.
   Bach traje3 l SQLite, 7iyed `DATA_SOURCE` (wla dir `DATA_SOURCE=local`).

## 5. MySQL (ikhtiyari, b phpMyAdmin)
Importi `database/na_boutique.sql` f phpMyAdmin, o f `backend/.env`:
```
DB_CLIENT=mysql2
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=na_boutique
```

## Fin kayn kolchi
| Dossier | Chno fih |
|---|---|
| `frontend/src/pages/shop` | pages dyal l boutique (accueil, boutique, produit, panier…) |
| `frontend/src/pages/admin` | pages dyal l admin |
| `frontend/src/components` | les composants (carte produit, header, footer…) |
| `frontend/src/styles` | CSS (couleurs f `global.css`, `:root`) |
| `frontend/public/img` | tsawr |
| `backend/src/routes` | les routes dyal l API |
| `backend/src/services` | l logique (produits, panier, commandes) |
| `backend/src/services/woo` | l pont m3a WooCommerce |
| `backend/src/db` | tables (migrations) o données de départ (seeds) |
| `wp-theme/` | thème WordPress N&A |

## Commandes mfidin
| Commande | Chno kadir |
|---|---|
| `npm run dev` | kaylanci kolchi |
| `npm test` | kayjerreb l API |
| `npm run lint` | kayverifi l code dyal React |
| `npm run build` | kaywjjed version production |
| `npm run db:reset` | kayrja3 la base kifma kant |

Ila tl3at lik chi erreur, nsakh l message dyalha o siftha liya.
