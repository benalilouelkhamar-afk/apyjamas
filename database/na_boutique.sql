-- ============================================================
--  N&A Boutique : base de données MySQL / MariaDB
--  À importer dans phpMyAdmin : créez la base "na_boutique"
--  (interclassement utf8mb4_unicode_ci), puis onglet Importer.
--  Contient : tables, 4 catégories, 19 produits, code BIENVENUE10,
--  réglages, et le compte admin admin@na-store.ma / na2026
--  (changez le mot de passe dans l'admin > Réglages).
-- ============================================================

SET NAMES utf8mb4;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `admins` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `name` varchar(80) DEFAULT '',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `admins_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES
(1,'admin@na-store.ma','$2b$10$MkPGiqH.gqjRAsVjyeU8neT3O7H7LqDvoVmPE7yTfGe1cXy2hGUha','Admin N&A','2026-11-29 02:35:43','2026-11-29 02:35:43');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(80) NOT NULL,
  `name` varchar(80) NOT NULL,
  `name_ar` varchar(80) DEFAULT '',
  `description` varchar(300) DEFAULT '',
  `image` varchar(300) DEFAULT '',
  `position` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES
(1,'nuit','Nuisettes & Pyjamas','ملابس النوم','Dentelle, satin et tulle pour des nuits douces.','/img/produits/nuisette-dentelle-ivoire.webp',0,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(2,'soiree','Robes de soirée','فساتين السهرة','Coupes près du corps, fentes et lacets.','/img/produits/robe-lacets-bordeaux.webp',1,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(3,'raqs','Badla Raqs Sharqi','بدلات الرقص','Brodées main : perles, cristal et pièces dorées.','/img/produits/badla-perles-ivoire.webp',2,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(4,'saidi','Badla Saïdi','البدلة الصعيدية','La rayée lamée, « محبوبة الجماهير ».','/img/produits/badla-saidi-bordeaux.webp',3,'2026-11-29 02:35:43','2026-11-29 02:35:43');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
DROP TABLE IF EXISTS `coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupons` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(30) NOT NULL,
  `type` varchar(10) NOT NULL DEFAULT 'pct',
  `value` int(11) NOT NULL,
  `min_total` int(11) DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `uses` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `coupons_code_unique` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `coupons` DISABLE KEYS */;
INSERT INTO `coupons` VALUES
(1,'BIENVENUE10','pct',10,200,1,0,'2026-11-29 02:35:43','2026-11-29 02:35:43');
/*!40000 ALTER TABLE `coupons` ENABLE KEYS */;
DROP TABLE IF EXISTS `knex_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `knex_migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `batch` int(11) DEFAULT NULL,
  `migration_time` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `knex_migrations` DISABLE KEYS */;
INSERT INTO `knex_migrations` VALUES
(1,'20261129000000_initial_schema.js',1,'2026-11-29 02:35:43');
/*!40000 ALTER TABLE `knex_migrations` ENABLE KEYS */;
DROP TABLE IF EXISTS `knex_migrations_lock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `knex_migrations_lock` (
  `index` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `is_locked` int(11) DEFAULT NULL,
  PRIMARY KEY (`index`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `knex_migrations_lock` DISABLE KEYS */;
INSERT INTO `knex_migrations_lock` VALUES
(1,0);
/*!40000 ALTER TABLE `knex_migrations_lock` ENABLE KEYS */;
DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` int(10) unsigned NOT NULL,
  `product_id` int(10) unsigned DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(100) DEFAULT NULL,
  `image` varchar(300) DEFAULT NULL,
  `size` varchar(30) DEFAULT '',
  `color` varchar(40) DEFAULT '',
  `price` int(11) NOT NULL,
  `qty` int(11) NOT NULL,
  `total` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_items_order_id_foreign` (`order_id`),
  KEY `order_items_product_id_foreign` (`product_id`),
  CONSTRAINT `order_items_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `ref` varchar(20) NOT NULL,
  `customer_name` varchar(80) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `city` varchar(60) NOT NULL,
  `address` varchar(300) NOT NULL,
  `note` varchar(500) DEFAULT '',
  `subtotal` int(11) NOT NULL,
  `shipping` int(11) NOT NULL DEFAULT 0,
  `discount` int(11) NOT NULL DEFAULT 0,
  `total` int(11) NOT NULL,
  `coupon` varchar(30) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'nouvelle',
  `admin_note` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `orders_ref_unique` (`ref`),
  KEY `orders_phone_index` (`phone`),
  KEY `orders_status_index` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(100) NOT NULL,
  `name` varchar(120) NOT NULL,
  `category_id` int(10) unsigned DEFAULT NULL,
  `price` int(11) DEFAULT NULL COMMENT 'DH ; null = prix sur WhatsApp',
  `old_price` int(11) DEFAULT NULL,
  `badge` varchar(30) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `sizes` text DEFAULT NULL,
  `colors` text DEFAULT NULL,
  `images` text DEFAULT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `position` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_slug_unique` (`slug`),
  KEY `products_category_id_active_index` (`category_id`,`active`),
  CONSTRAINT `products_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES
(1,'peignoir-tulle-blanc','Ensemble Mariée — satin & tulle brodé',1,349,420,'Best-seller','Nuisette en satin blanc sous un long peignoir en tulle, manches évasées et broderies florales en relief. La pièce que nos clientes choisissent pour leur nuit de noces.','[\"S\",\"M\",\"L\",\"XL\"]','[\"Blanc\"]','[\"/img/produits/peignoir-tulle-blanc.webp\"]',12,1,1,0,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(2,'nuisette-dentelle-ivoire','Nuisette dentelle ivoire + peignoir',1,249,NULL,'Nouveau','Dentelle ajourée sur fond satin, petit nœud au décolleté et peignoir assorti à porter ouvert. Taille généreuse, tombe joliment sur les formes.','[\"M\",\"L\",\"XL\",\"XXL\"]','[\"Ivoire\"]','[\"/img/produits/nuisette-dentelle-ivoire.webp\"]',12,1,1,1,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(3,'nuisette-fleurie','Nuisette fleurie « Warda »',1,199,NULL,NULL,'Jersey doux imprimé de petites roses, bordures en dentelle et ruban rose sous la poitrine. Confortable du soir au matin.','[\"S\",\"M\",\"L\"]','[\"Blanc fleuri\"]','[\"/img/produits/nuisette-fleurie.webp\"]',12,1,0,2,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(4,'babydoll-plumes','Babydoll voile & plumes',1,249,299,'Promo','Voile transparent, bonnets froncés et finitions plumes au bas et au décolleté. Existe en trois couleurs.','[\"S\",\"M\",\"L\",\"XL\"]','[\"Bordeaux\",\"Blanc\",\"Noir\"]','[\"/img/produits/babydoll-plumes.webp\"]',12,1,0,3,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(5,'robe-voile-noire','Robe longue voile noir, dos plongeant',2,299,NULL,'Nouveau','Mousseline noire, manches papillon volantées, lacets croisés au décolleté et fente haute. Le dos est en voile transparent.','[\"S\",\"M\",\"L\",\"XL\"]','[\"Noir\"]','[\"/img/produits/robe-voile-noire.webp\"]',12,1,0,4,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(6,'robe-lacets-bordeaux','Robe lacets bordeaux',2,299,NULL,'Best-seller','Maille stretch manches longues, laçage devant et sur les côtés, fente latérale. Disponible en bordeaux et en noir.','[\"S\",\"M\",\"L\"]','[\"Bordeaux\",\"Noir\"]','[\"/img/produits/robe-lacets-bordeaux.webp\",\"/img/produits/robe-lacets-noire.webp\"]',12,1,1,5,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(7,'robe-leopard-franges','Robe léopard à franges',2,199,NULL,NULL,'Imprimé léopard, bretelles à nouer, dos lacé et ourlet à franges qui bouge à chaque pas.','[\"M\",\"L\",\"XL\"]','[\"Léopard\"]','[\"/img/produits/robe-leopard-franges.webp\"]',12,1,0,6,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(8,'robe-noire-dos-nu','Robe sirène dos ouvert',2,249,NULL,NULL,'Longue robe ajustée, bretelles fines, dos découvert et rangée de boutons dorés sur la fente.','[\"S\",\"M\",\"L\"]','[\"Noir\"]','[\"/img/produits/robe-noire-dos-nu.webp\"]',12,1,0,7,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(9,'robe-sable-asymetrique','Robe sable liseré noir',2,249,NULL,NULL,'Une épaule, découpes graphiques soulignées de noir et fente asymétrique.','[\"S\",\"M\",\"L\"]','[\"Sable\"]','[\"/img/produits/robe-sable-asymetrique.webp\"]',12,1,0,8,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(10,'robe-rose-fendue','Robe rose fendue',2,199,249,'Promo','Maille côtelée rose bonbon, bretelles fines et double fente devant.','[\"S\",\"M\",\"L\"]','[\"Rose\"]','[\"/img/produits/robe-rose-fendue.webp\"]',12,1,0,9,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(11,'badla-perles-ivoire','Badla perles ivoire — Professional',3,NULL,NULL,'Fait main','Soutien-gorge et ceinture entièrement rebrodés de perles et cristaux en cascade, jupe en voile ivoire double fente. Pièce de scène, faite à la main.','[\"Sur mesure\"]','[\"Ivoire & argent\"]','[\"/img/produits/badla-perles-ivoire.webp\",\"/img/produits/badla-perles-ivoire-2.webp\"]',2,1,0,10,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(12,'badla-ivoire-pieces','Badla blanche aux pièces dorées',3,499,NULL,'Nouveau','Haut brodé de sequins or, jupe sirène fendue, manches en tulle et pluie de pièces dorées sur les fentes.','[\"Standard\"]','[\"Blanc & or\"]','[\"/img/produits/badla-ivoire-pieces.webp\"]',12,1,0,11,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(13,'badla-rouge-cristal','Badla rouge cristal',3,NULL,NULL,'Fait main','Robe de danse rebrodée de perles rouges et dorées, découpe au ventre et fente profonde. Pour la scène et les grandes soirées.','[\"Sur mesure\"]','[\"Rouge & or\"]','[\"/img/produits/badla-rouge-cristal.webp\"]',2,1,0,12,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(14,'badla-ciel-or','Badla bleu ciel & or',3,399,NULL,NULL,'Soutien-gorge à pampilles de pièces, ceinture à chaînettes, jarretière assortie et jupe voile bleu ciel.','[\"Standard\"]','[\"Bleu ciel & or\"]','[\"/img/produits/badla-ciel-or.webp\"]',12,1,0,13,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(15,'badla-bleu-or','Badla bleu roi franges or',3,399,NULL,NULL,'Franges perlées dorées sur haut et ceinture, jupe bleu roi. Un classique qui brille sous la lumière.','[\"Standard\"]','[\"Bleu roi & or\"]','[\"/img/produits/badla-bleu-or.webp\"]',12,1,0,14,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(16,'badla-duo-rose-ciel','Badla brodée — fuchsia ou ciel',3,449,NULL,NULL,'Haut et ceinture brodés or à franges, jupe en voile fluide. Choisissez votre couleur.','[\"Standard\"]','[\"Fuchsia\",\"Bleu ciel\"]','[\"/img/produits/badla-duo-rose-ciel.webp\",\"/img/produits/badla-vitrine-duo.webp\"]',12,1,0,15,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(17,'badla-duo-bleu-fuchsia','Badla franges dorées — bleu ou fuchsia',3,399,NULL,NULL,'Le modèle « à franges » qui a fait le tour de nos stories, en deux couleurs vives.','[\"Standard\"]','[\"Bleu roi\",\"Fuchsia\"]','[\"/img/produits/badla-duo-bleu-fuchsia.webp\"]',12,1,0,16,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(18,'badla-voile-blanc','Abaya de danse blanche, ceinture bordeaux',3,349,NULL,NULL,'Longue robe en voile blanc et ceinture à volants de sequins bordeaux, collier plastron assorti.','[\"Standard\"]','[\"Blanc & bordeaux\"]','[\"/img/produits/badla-voile-blanc.webp\"]',12,1,0,17,'2026-11-29 02:35:43','2026-11-29 02:35:43'),
(19,'badla-saidi-bordeaux','Badla Saïdi rayée lamée',4,299,349,'Best-seller','Robe rayée lamée or, ceinture à volants de sequins et plastron de pièces. « محبوبة الجماهير » revient — livraison offerte.','[\"Standard\"]','[\"Bordeaux\",\"Bleu nuit\",\"Noir & or\",\"Rose poudré\"]','[\"/img/produits/badla-saidi-bordeaux.webp\",\"/img/boutique/vitrine-saidi.webp\"]',12,1,1,18,'2026-11-29 02:35:43','2026-11-29 02:35:43');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `key` varchar(60) NOT NULL,
  `value` text DEFAULT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES
('announcement','\"Livraison partout au Maroc\"'),
('freeShippingFrom','299'),
('instagram','\"https://www.instagram.com/n_apyjamas/\"'),
('shippingFee','30'),
('shopName','\"N&A\"'),
('whatsapp','\"212660700499\"'),
('whatsappDisplay','\"+212 660-700499\"');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

