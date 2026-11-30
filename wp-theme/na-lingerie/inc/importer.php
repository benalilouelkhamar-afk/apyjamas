<?php
/**
 * Importeur du contenu N&A : catégories, produits (avec photos), pages et menu.
 * Apparence > Contenu N&A. Peut être relancé : ce qui existe déjà est ignoré.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'admin_menu', function () {
	add_theme_page( 'Contenu N&A', 'Contenu N&A', 'manage_options', 'na-import', 'na_import_page' );
} );

add_action( 'admin_notices', function () {
	if ( get_option( 'na_import_fait' ) || ( isset( $_GET['page'] ) && 'na-import' === $_GET['page'] ) || ! current_user_can( 'manage_options' ) ) return;
	printf( '<div class="notice notice-info"><p><strong>Thème N&amp;A :</strong> importez les produits, pages et menu en un clic. <a href="%s">Importer le contenu</a></p></div>', esc_url( admin_url( 'themes.php?page=na-import' ) ) );
} );

function na_import_page() {
	echo '<div class="wrap"><h1>Contenu N&amp;A</h1>';
	if ( ! class_exists( 'WooCommerce' ) ) {
		echo '<div class="notice notice-error"><p>Installez et activez d\'abord <strong>WooCommerce</strong>.</p></div></div>';
		return;
	}
	if ( isset( $_POST['na_go'] ) && check_admin_referer( 'na_import' ) ) {
		@set_time_limit( 300 );
		$log = na_importer();
		update_option( 'na_import_fait', 1 );
		echo '<div class="notice notice-success"><p>Import terminé.</p></div><ul style="list-style:disc;padding-left:2em">';
		foreach ( $log as $l ) echo '<li>' . esc_html( $l ) . '</li>';
		echo '</ul><p><a class="button button-primary" href="' . esc_url( home_url( '/' ) ) . '">Voir le site</a></p></div>';
		return;
	}
	echo '<p>Crée les 4 catégories, les ' . count( na_donnees()['products'] ) . ' produits avec leurs photos, les pages (Accueil, Raqs Sharqi, Showroom, Contact, Suivi), le menu, et règle la boutique pour le Maroc : dirham, livraison 30 DH (offerte dès 299 DH), paiement à la livraison, code BIENVENUE10.</p>';
	echo '<form method="post">';
	wp_nonce_field( 'na_import' );
	echo '<p><button class="button button-primary button-hero" name="na_go" value="1">Importer le contenu N&amp;A</button></p></form></div>';
}

function na_donnees() {
	return json_decode( file_get_contents( NA_DIR . '/inc/products.json' ), true );
}

function na_media( $chemin, $titre ) {
	$source = NA_DIR . '/assets/img/' . preg_replace( '#^images/#', '', $chemin );
	if ( ! file_exists( $source ) ) return 0;
	$exist = get_posts( array( 'post_type' => 'attachment', 'meta_key' => '_na_source', 'meta_value' => basename( $source ), 'posts_per_page' => 1, 'fields' => 'ids' ) );
	if ( $exist ) return $exist[0];
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$tmp = wp_tempnam( basename( $source ) );
	copy( $source, $tmp );
	$id = media_handle_sideload( array( 'name' => basename( $source ), 'tmp_name' => $tmp ), 0, $titre );
	if ( is_wp_error( $id ) ) { @unlink( $tmp ); return 0; }
	update_post_meta( $id, '_na_source', basename( $source ) );
	return $id;
}

function na_importer() {
	$d   = na_donnees();
	$log = array();

	update_option( 'woocommerce_currency', 'MAD' );
	update_option( 'woocommerce_default_country', 'MA' );
	update_option( 'woocommerce_currency_pos', 'right_space' );
	update_option( 'woocommerce_price_num_decimals', 0 );
	update_option( 'woocommerce_allowed_countries', 'specific' );
	update_option( 'woocommerce_specific_allowed_countries', array( 'MA' ) );
	update_option( 'woocommerce_ship_to_countries', 'specific' );
	update_option( 'woocommerce_specific_ship_to_countries', array( 'MA' ) );
	update_option( 'woocommerce_ship_to_destination', 'billing_only' );
	update_option( 'woocommerce_calc_shipping', 'yes' );
	update_option( 'woocommerce_enable_guest_checkout', 'yes' );
	update_option( 'woocommerce_enable_coupons', 'yes' );
	update_option( 'woocommerce_manage_stock', 'yes' );
	update_option( 'woocommerce_coming_soon', 'no' ); // WooCommerce 9.1+ : boutique visible tout de suite
	update_option( 'woocommerce_store_pages_only', 'no' );

	/* catégories */
	$cats = array();
	foreach ( $d['categories'] as $c ) {
		$t = get_term_by( 'slug', $c['id'], 'product_cat' );
		if ( ! $t ) {
			$r = wp_insert_term( $c['nom'], 'product_cat', array( 'slug' => $c['id'], 'description' => $c['texte'] ) );
			$tid = is_wp_error( $r ) ? 0 : $r['term_id'];
			$log[] = 'Catégorie créée : ' . $c['nom'];
		} else {
			$tid = $t->term_id;
		}
		if ( $tid ) {
			$img = na_media( $c['image'], $c['nom'] );
			if ( $img ) update_term_meta( $tid, 'thumbnail_id', $img );
		}
		$cats[ $c['id'] ] = $tid;
	}

	/* produits */
	foreach ( $d['products'] as $i => $p ) {
		if ( get_page_by_path( $p['id'], OBJECT, 'product' ) ) { $log[] = 'Déjà présent : ' . $p['nom']; continue; }
		$imgs = array_values( array_filter( array_map( function ( $s ) use ( $p ) { return na_media( $s, $p['nom'] ); }, $p['images'] ) ) );
		$regulier = $p['ancienPrix'] ?? $p['prix'];
		$promo    = $p['ancienPrix'] ? $p['prix'] : '';
		$variable = $p['prix'] !== null && ( count( $p['tailles'] ) > 1 || count( $p['couleurs'] ) > 1 );

		$prod = $variable ? new WC_Product_Variable() : new WC_Product_Simple();
		$prod->set_name( $p['nom'] );
		$prod->set_slug( $p['id'] );
		$prod->set_status( 'publish' );
		$prod->set_description( $p['description'] );
		$prod->set_short_description( $p['description'] );
		$prod->set_category_ids( array_filter( array( $cats[ $p['categorie'] ] ?? 0 ) ) );
		if ( $imgs ) { $prod->set_image_id( $imgs[0] ); $prod->set_gallery_image_ids( array_slice( $imgs, 1 ) ); }

		$attrs = array();
		foreach ( array( 'Couleur' => $p['couleurs'], 'Taille' => $p['tailles'] ) as $nom => $vals ) {
			$a = new WC_Product_Attribute();
			$a->set_name( $nom );
			$a->set_options( $vals );
			$a->set_visible( true );
			$a->set_variation( $variable && count( $vals ) > 1 );
			$attrs[] = $a;
		}
		$prod->set_attributes( $attrs );

		if ( ! $variable && $p['prix'] !== null ) {
			$prod->set_regular_price( (string) $regulier );
			if ( $promo !== '' ) $prod->set_sale_price( (string) $promo );
		}
		$prod->set_manage_stock( true );
		$prod->set_stock_quantity( null === $p['prix'] ? 2 : 12 );
		$prod->set_featured( in_array( $p['id'], array( 'peignoir-tulle-blanc', 'robe-lacets-bordeaux', 'nuisette-dentelle-ivoire', 'badla-saidi-bordeaux' ), true ) );
		$prod->set_menu_order( $i );
		$id = $prod->save();
		if ( $p['badge'] && $p['badge'] !== 'Promo' ) update_post_meta( $id, '_na_badge', $p['badge'] );

		if ( $variable ) {
			$couleurs = count( $p['couleurs'] ) > 1 ? $p['couleurs'] : array( null );
			$tailles  = count( $p['tailles'] ) > 1 ? $p['tailles'] : array( null );
			foreach ( $couleurs as $c ) foreach ( $tailles as $t ) {
				$v = new WC_Product_Variation();
				$v->set_parent_id( $id );
				$att = array();
				if ( $c !== null ) $att['couleur'] = $c;
				if ( $t !== null ) $att['taille'] = $t;
				$v->set_attributes( $att );
				$v->set_regular_price( (string) $regulier );
				if ( $promo !== '' ) $v->set_sale_price( (string) $promo );
				$v->set_status( 'publish' );
				$v->save();
			}
			WC_Product_Variable::sync( $id );
		}
		$log[] = 'Produit créé : ' . $p['nom'];
	}

	/* pages */
	$pages = array( 'accueil' => 'Accueil', 'raqs-sharqi' => 'Raqs Sharqi', 'showroom' => 'Le showroom', 'contact' => 'Contact', 'suivi' => 'Suivi de commande' );
	$ids   = array();
	foreach ( $pages as $slug => $titre ) {
		$pg = get_page_by_path( $slug );
		$ids[ $slug ] = $pg ? $pg->ID : wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $titre, 'post_name' => $slug ) );
		if ( ! $pg ) $log[] = 'Page créée : ' . $titre;
	}
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $ids['accueil'] );

	/* menu principal */
	if ( ! has_nav_menu( 'principal' ) ) {
		$menu = wp_create_nav_menu( 'Menu N&A' );
		if ( ! is_wp_error( $menu ) ) {
			wp_update_nav_menu_item( $menu, 0, array( 'menu-item-title' => 'Boutique', 'menu-item-object' => 'page', 'menu-item-object-id' => wc_get_page_id( 'shop' ), 'menu-item-type' => 'post_type', 'menu-item-status' => 'publish' ) );
			if ( ! empty( $cats['nuit'] ) ) wp_update_nav_menu_item( $menu, 0, array( 'menu-item-title' => 'Nuit', 'menu-item-object' => 'product_cat', 'menu-item-object-id' => $cats['nuit'], 'menu-item-type' => 'taxonomy', 'menu-item-status' => 'publish' ) );
			foreach ( array( 'raqs-sharqi', 'showroom', 'contact' ) as $slug ) {
				wp_update_nav_menu_item( $menu, 0, array( 'menu-item-title' => $pages[ $slug ], 'menu-item-object' => 'page', 'menu-item-object-id' => $ids[ $slug ], 'menu-item-type' => 'post_type', 'menu-item-status' => 'publish' ) );
			}
			$loc = get_theme_mod( 'nav_menu_locations', array() );
			$loc['principal'] = $menu;
			set_theme_mod( 'nav_menu_locations', $loc );
			$log[] = 'Menu principal créé';
		}
	}

	/* panier et commande : version classique (le thème l'habille et y ajoute WhatsApp) */
	foreach ( array( 'cart' => '[woocommerce_cart]', 'checkout' => '[woocommerce_checkout]' ) as $page => $code ) {
		$pid = wc_get_page_id( $page );
		if ( $pid > 0 && false === strpos( (string) get_post_field( 'post_content', $pid ), $code ) ) {
			wp_update_post( array( 'ID' => $pid, 'post_content' => '<!-- wp:shortcode -->' . $code . '<!-- /wp:shortcode -->' ) );
			$log[] = 'Page ' . get_the_title( $pid ) . ' : version classique';
		}
	}

	/* livraison : Maroc, 30 DH, offerte dès 299 DH */
	if ( class_exists( 'WC_Shipping_Zones' ) ) {
		$zone = null;
		foreach ( WC_Shipping_Zones::get_zones() as $z ) {
			if ( 'Maroc' === $z['zone_name'] ) $zone = new WC_Shipping_Zone( $z['id'] );
		}
		if ( ! $zone ) {
			$zone = new WC_Shipping_Zone();
			$zone->set_zone_name( 'Maroc' );
			$zone->add_location( 'MA', 'country' );
			$zone->save();
			$flat = $zone->add_shipping_method( 'flat_rate' );
			update_option( 'woocommerce_flat_rate_' . $flat . '_settings', array( 'title' => 'Livraison à domicile', 'tax_status' => 'none', 'cost' => '30' ) );
			$free = $zone->add_shipping_method( 'free_shipping' );
			update_option( 'woocommerce_free_shipping_' . $free . '_settings', array( 'title' => 'Livraison offerte', 'requires' => 'min_amount', 'min_amount' => '299', 'ignore_discounts' => 'no' ) );
			WC_Cache_Helper::get_transient_version( 'shipping', true );
			$log[] = 'Livraison : 30 DH, offerte dès 299 DH';
		}
	}

	/* code promo de bienvenue */
	if ( class_exists( 'WC_Coupon' ) && ! wc_get_coupon_id_by_code( 'bienvenue10' ) ) {
		$c = new WC_Coupon();
		$c->set_code( 'bienvenue10' );
		$c->set_discount_type( 'percent' );
		$c->set_amount( 10 );
		$c->set_minimum_amount( 200 );
		$c->set_description( 'Bienvenue : -10 % dès 200 DH' );
		$c->save();
		$log[] = 'Code promo BIENVENUE10 créé';
	}

	/* paiement à la livraison */
	$cod = get_option( 'woocommerce_cod_settings', array() );
	$cod['enabled'] = 'yes';
	$cod['title']   = 'Paiement à la livraison';
	$cod['description'] = 'Vous payez en espèces à la réception du colis.';
	$cod['enable_for_virtual'] = 'yes';
	foreach ( array( 'bacs', 'cheque', 'paypal' ) as $g ) {
		$o = get_option( 'woocommerce_' . $g . '_settings', array() );
		if ( is_array( $o ) && $o ) { $o['enabled'] = 'no'; update_option( 'woocommerce_' . $g . '_settings', $o ); }
	}
	update_option( 'woocommerce_cod_settings', $cod );

	flush_rewrite_rules();
	return $log;
}
