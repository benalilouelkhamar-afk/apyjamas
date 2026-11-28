# Thème WordPress N&A (WooCommerce)

Thème sur mesure, version « rose poudré » du site N&A.

## Installation
1. Installez **WooCommerce** (et terminez son assistant, ou passez-le).
2. Apparence > Thèmes > Ajouter > Téléverser : `na-lingerie.zip`, puis Activer.
3. Apparence > **Contenu N&A** > « Importer le contenu N&A ».
   Crée les 4 catégories, les 19 produits avec photos et variantes (couleur / taille),
   les pages Accueil, Showroom, Contact, le menu, la devise MAD et le paiement à la livraison.
4. Réglages > Permaliens > Enregistrer (une fois).
5. Apparence > Personnaliser > **N&A — Boutique** : numéro WhatsApp, Instagram, slogan.

## Ce que fait le thème
- Accueil, boutique, catégories, fiche produit, panier et commande stylés comme la maquette.
- Bouton « Commander sur WhatsApp » sur chaque fiche et dans le panier (message prérempli).
- Produits sans prix = « Prix sur WhatsApp » (badlas faites main).
- Badge produit : champ personnalisé `_na_badge` (Nouveau, Best-seller, Fait main). Les promos s'affichent seules.
- Commande classique WooCommerce aussi possible (paiement à la livraison, champs simplifiés pour le Maroc).

## Import CSV (alternative)
`produits-na-woocommerce.csv` pour Produits > Importer. Les liens d'images pointent vers
`http://localhost/wp-content/themes/na-lingerie/...` : remplacez `http://localhost` par l'adresse du site si besoin.
L'importeur intégré (étape 3) est plus simple et n'a pas besoin de ce fichier.

## Panier / Commande
Si les pages Panier et Commande utilisent les blocs WooCommerce, le bouton WhatsApp du panier
n'apparaît que avec le shortcode classique `[woocommerce_cart]`. Pour l'avoir, remplacez le bloc Panier
par ce shortcode.
