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
	echo '<p>Crée les 4 catégories, les ' . count( na_donnees()['products'] ) . ' produits avec leurs photos, les pages Accueil / Showroom / Contact, le menu principal, et règle la devise en dirham.</p>';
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
	foreach ( $d['products'] as $p ) {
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
	$pages = array( 'accueil' => 'Accueil', 'showroom' => 'Le showroom', 'contact' => 'Contact' );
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
			foreach ( array( 'nuit' => 'Nuit', 'raqs' => 'Raqs Sharqi' ) as $slug => $t ) {
				if ( ! empty( $cats[ $slug ] ) ) wp_update_nav_menu_item( $menu, 0, array( 'menu-item-title' => $t, 'menu-item-object' => 'product_cat', 'menu-item-object-id' => $cats[ $slug ], 'menu-item-type' => 'taxonomy', 'menu-item-status' => 'publish' ) );
			}
			foreach ( array( 'showroom', 'contact' ) as $slug ) {
				wp_update_nav_menu_item( $menu, 0, array( 'menu-item-title' => $pages[ $slug ], 'menu-item-object' => 'page', 'menu-item-object-id' => $ids[ $slug ], 'menu-item-type' => 'post_type', 'menu-item-status' => 'publish' ) );
			}
			$loc = get_theme_mod( 'nav_menu_locations', array() );
			$loc['principal'] = $menu;
			set_theme_mod( 'nav_menu_locations', $loc );
			$log[] = 'Menu principal créé';
		}
	}

	/* paiement à la livraison */
	$cod = get_option( 'woocommerce_cod_settings', array() );
	$cod['enabled'] = 'yes';
	$cod['title']   = 'Paiement à la livraison';
	update_option( 'woocommerce_cod_settings', $cod );

	flush_rewrite_rules();
	return $log;
}
