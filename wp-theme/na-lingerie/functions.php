<?php
/**
 * N&A Lingerie — fonctions du thème
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'NA_VER', '2.1.0' );
define( 'NA_URI', get_template_directory_uri() );
define( 'NA_DIR', get_template_directory() );

/* ---------- réglages de base ---------- */
add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'na-lingerie', NA_DIR . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 600,
		'single_image_width'    => 900,
		'product_grid'          => array( 'default_columns' => 4, 'default_rows' => 5, 'max_columns' => 4 ),
	) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
	register_nav_menus( array(
		'principal' => __( 'Menu principal', 'na-lingerie' ),
		'pied'      => __( 'Menu pied de page', 'na-lingerie' ),
	) );
} );

/* ---------- styles & scripts ---------- */
add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'na-fonts', 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Jost:wght@300;400;500&display=swap', array(), null );
	wp_enqueue_style( 'na-main', NA_URI . '/assets/css/main.css', array(), NA_VER );
	if ( class_exists( 'WooCommerce' ) ) {
		wp_enqueue_style( 'na-woo', NA_URI . '/assets/css/woo.css', array( 'na-main' ), NA_VER );
	}
	wp_enqueue_script( 'na-theme', NA_URI . '/assets/js/theme.js', array(), NA_VER, true );
} );

/* WooCommerce : tout le style vient du thème (assets/css/woo.css) */
add_filter( 'woocommerce_enqueue_styles', '__return_empty_array' );

/* ---------- personnalisation (Apparence > Personnaliser > N&A) ---------- */
add_action( 'customize_register', function ( $wp ) {
	$wp->add_section( 'na_boutique', array( 'title' => 'N&A — Boutique', 'priority' => 30 ) );
	$champs = array(
		'na_whatsapp'   => array( 'WhatsApp (format 212XXXXXXXXX)', '212660700499' ),
		'na_wa_affiche' => array( 'WhatsApp affiché', '+212 660-700499' ),
		'na_instagram'  => array( 'Lien Instagram', 'https://www.instagram.com/n_apyjamas/' ),
		'na_slogan'     => array( 'Slogan', 'Sexy · Confortable · Abordable' ),
	);
	foreach ( $champs as $id => $c ) {
		$wp->add_setting( $id, array( 'default' => $c[1], 'sanitize_callback' => 'sanitize_text_field' ) );
		$wp->add_control( $id, array( 'label' => $c[0], 'section' => 'na_boutique', 'type' => 'text' ) );
	}
} );

function na_opt( $id ) {
	$def = array(
		'na_whatsapp'   => '212660700499',
		'na_wa_affiche' => '+212 660-700499',
		'na_instagram'  => 'https://www.instagram.com/n_apyjamas/',
		'na_slogan'     => 'Sexy · Confortable · Abordable',
	);
	return get_theme_mod( $id, $def[ $id ] ?? '' );
}
/* messages du bandeau défilant (modifiables dans N&A Boutique > Réglages) */
function na_bandeau() {
	$def = array( 'Livraison partout au Maroc', 'Paiement à la livraison', 'Emballage discret', 'Commandes en gros sur WhatsApp', 'Badlas brodées à la main' );
	$v   = trim( (string) get_theme_mod( 'na_bandeau', '' ) );
	return $v ? array_values( array_filter( array_map( 'trim', explode( "\n", $v ) ) ) ) : $def;
}
function na_wa( $texte = '' ) {
	return 'https://wa.me/' . preg_replace( '/\D/', '', na_opt( 'na_whatsapp' ) ) . ( $texte ? '?text=' . rawurlencode( $texte ) : '' );
}
function na_img( $chemin ) {
	return esc_url( NA_URI . '/assets/img/' . ltrim( $chemin, '/' ) );
}
function na_icone( $nom ) {
	$i = array(
		'couronne' => '<svg viewBox="0 0 44 28" fill="currentColor" aria-hidden="true"><path d="M3 24h38v3H3zM4 22 1 6l11 8 10-13 10 13 11-8-3 16z"/><circle cx="1.5" cy="5" r="1.6"/><circle cx="22" cy="1.6" r="1.6"/><circle cx="42.5" cy="5" r="1.6"/></svg>',
		'sac'      => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
		'wa'       => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
	);
	return $i[ $nom ] ?? '';
}

/* ---------- WooCommerce ---------- */
if ( class_exists( 'WooCommerce' ) || defined( 'WC_PLUGIN_FILE' ) ) {
	require NA_DIR . '/inc/woocommerce.php';
	require NA_DIR . '/inc/commande.php';
}
require NA_DIR . '/inc/importer.php';
require NA_DIR . '/inc/tete.php';
require NA_DIR . '/inc/admin-na.php';

/* compteur panier en AJAX */
add_filter( 'woocommerce_add_to_cart_fragments', function ( $f ) {
	$n = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	$f['i.na-compteur'] = '<i class="na-compteur" style="' . ( $n ? '' : 'display:none' ) . '">' . $n . '</i>';
	return $f;
} );

/* menu de secours si aucun menu n'est assigné */
function na_menu_secours() {
	$shop = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
	$liens = array(
		array( $shop, 'Boutique' ),
		array( na_cat_url( 'nuit' ), 'Nuit' ),
		array( na_page_url( 'raqs-sharqi' ), 'Raqs Sharqi' ),
		array( na_page_url( 'showroom' ), 'Le showroom' ),
		array( na_page_url( 'contact' ), 'Contact' ),
	);
	foreach ( $liens as $l ) printf( '<a href="%s">%s</a>', esc_url( $l[0] ), esc_html( $l[1] ) );
}
