# Thème WordPress N&A (WooCommerce) — v2

Thème sur mesure « rose poudré » : toute la boutique N&A dans WordPress, sans React.
Le back-office, c'est WordPress + WooCommerce (commandes, produits, stock, clientes, codes promo).

## Installation (10 minutes)
1. WordPress installé (XAMPP en local ou hébergement en ligne).
2. Extensions > Ajouter : installez et activez **WooCommerce** (vous pouvez passer son assistant).
3. Apparence > Thèmes > Ajouter > Téléverser : `na-lingerie.zip`, puis **Activer**.
4. Apparence > **Contenu N&A** > « Importer le contenu N&A ». En un clic :
   - 4 catégories et 19 produits avec photos, couleurs, tailles, prix promo et stock ;
   - pages Accueil, Raqs Sharqi, Showroom, Contact, Suivi de commande + menu ;
   - boutique réglée pour le Maroc : dirham, livraison 30 DH (offerte dès 299 DH),
     paiement à la livraison seulement, code promo BIENVENUE10 (-10 % dès 200 DH) ;
   - panier et commande en version classique (avec bouton WhatsApp).
5. Réglages > Permaliens > « Titre de la publication » > Enregistrer.
6. Apparence > Personnaliser > **N&A — Boutique** : numéro WhatsApp, Instagram, slogan.

## Côté boutique
- Accueil, boutique (filtres, tri, recherche), catégories, fiche produit avec variantes.
- Panier, commande simplifiée (nom, téléphone marocain vérifié, ville, adresse ; email facultatif).
- Page de remerciement avec bouton « Confirmer sur WhatsApp ».
- Suivi de commande (`/suivi/`) : référence NA-xxxx + téléphone.
- Commande WhatsApp sur chaque fiche et depuis le panier. Produit sans prix = « Prix sur WhatsApp ».

## Tableau de bord N&A (menu « N&A Boutique » dans wp-admin)
Après connexion, la gérante arrive directement dessus. Tout vient de WooCommerce :
- **Tableau de bord** : chiffre d'affaires du mois, commandes, à confirmer, ventes des 14 derniers jours,
  meilleures ventes, dernières commandes, stock bas.
- **Commandes** : filtres par statut, recherche (réf, nom, téléphone, ville), bouton WhatsApp,
  bouton « → étape suivante » (Nouvelle → Confirmée → Expédiée → Livrée), annulation, export CSV.
- **Produits** : stock modifiable sur place, badge, en ligne / masqué, coup de cœur (étoile).
- **Codes promo** : création, activation, suppression.
- **Réglages** : WhatsApp, Instagram, slogan, messages du bandeau, frais de livraison et seuil de livraison offerte.

## Côté administration (WooCommerce > Commandes)
- Statuts : **Nouvelle (à confirmer) → Confirmée → Expédiée → Livrée** (+ Annulée), aussi en actions groupées.
  La cliente voit l'étape sur la page Suivi. Une commande annulée remet le stock.
- Colonne Téléphone avec lien WhatsApp direct, et bouton « Écrire sur WhatsApp » dans chaque commande.
- Produits : champ **Badge N&A** (Nouveau, Best-seller, Fait main) dans l'onglet Général.
  « Produit mis en avant » (étoile) = affiché dans les coups de cœur de l'accueil.
- Livraison : WooCommerce > Réglages > Expédition > zone Maroc. Codes promo : Marketing > Codes promo.

## Import CSV (alternative)
`produits-na-woocommerce.csv` pour Produits > Importer. Les liens d'images pointent vers
`http://localhost/wp-content/themes/na-lingerie/...`. L'importeur intégré (étape 4) est plus simple.
