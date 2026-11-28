<?php
/**
 * Intégration WooCommerce : grille, badges, prix sur demande, commande WhatsApp.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/* wrappers du thème */
remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );

add_filter( 'loop_shop_columns', function () { return 4; } );
add_filter( 'loop_shop_per_page', function () { return 24; } );
add_filter( 'woocommerce_output_related_products_args', function ( $a ) {
	$a['posts_per_page'] = 4; $a['columns'] = 4; return $a;
} );

/* badge (champ personnalisé _na_badge) */
function na_badge( $product ) {
	$b = get_post_meta( $product->get_id(), '_na_badge', true );
	if ( ! $b && $product->is_on_sale() ) $b = 'Promo';
	if ( ! $b ) return '';
	$cls = $b === 'Promo' ? 'badge--promo' : ( $b === 'Fait main' ? 'badge--main' : '' );
	return '<span class="badge ' . esc_attr( $cls ) . '">' . esc_html( $b ) . '</span>';
}

/* produit sans prix => « Prix sur WhatsApp » */
add_filter( 'woocommerce_empty_price_html', function () {
	return '<span class="devis">Prix sur WhatsApp</span>';
} );

/* Boutons WhatsApp sur la fiche produit */
add_action( 'woocommerce_single_product_summary', function () {
	global $product;
	$prix = $product->get_price();
	$msg  = "Salam N&A 👋\nJe voudrais " . ( $prix === '' ? "le prix de" : "commander" ) . " :\n• " . $product->get_name() . "\n" . get_permalink( $product->get_id() );
	printf(
		'<a class="btn btn--wa na-wa-produit" target="_blank" rel="noopener" href="%s">%s %s</a>',
		esc_url( na_wa( $msg ) ),
		na_icone( 'wa' ),
		$prix === '' ? 'Demander le prix sur WhatsApp' : 'Commander directement sur WhatsApp'
	);
}, 35 );

/* Infos livraison sous le bouton */
add_action( 'woocommerce_single_product_summary', function () {
	echo '<div class="accordeon na-infos">
	<details open><summary>Livraison</summary><p>Livraison partout au Maroc, paiement à la livraison. Colis neutre et discret.</p></details>
	<details><summary>Tailles</summary><p>En cas de doute, envoyez-nous votre taille habituelle et votre poids sur WhatsApp : on vous conseille avant l\'envoi.</p></details>
	<details><summary>Échange</summary><p>Pour des raisons d\'hygiène, la lingerie et les nuisettes ne sont ni reprises ni échangées.</p></details>
	</div>';
}, 45 );

/* Commande du panier sur WhatsApp */
add_action( 'woocommerce_proceed_to_checkout', function () {
	if ( ! WC()->cart || WC()->cart->is_empty() ) return;
	$lignes = array();
	foreach ( WC()->cart->get_cart() as $item ) {
		$p    = $item['data'];
		$attr = ! empty( $item['variation'] ) ? ' (' . implode( ', ', array_filter( $item['variation'] ) ) . ')' : '';
		$lignes[] = '• ' . $p->get_name() . $attr . ' x' . $item['quantity'] . ' — ' . wp_strip_all_tags( wc_price( $p->get_price() * $item['quantity'] ) );
	}
	$msg = "Salam N&A 👋 Nouvelle commande :\n\n" . implode( "\n", $lignes ) . "\n\nTotal : " . wp_strip_all_tags( WC()->cart->get_total() ) . "\n\nNom :\nVille :\nAdresse :";
	printf( '<a class="btn btn--wa na-wa-panier" target="_blank" rel="noopener" href="%s">%s Commander sur WhatsApp</a>', esc_url( na_wa( $msg ) ), na_icone( 'wa' ) );
}, 25 );

/* Paiement à la livraison seul + champs simplifiés pour le Maroc */
add_filter( 'woocommerce_checkout_fields', function ( $f ) {
	foreach ( array( 'billing_company', 'billing_address_2', 'billing_postcode', 'billing_state' ) as $k ) unset( $f['billing'][ $k ] );
	if ( isset( $f['billing']['billing_email'] ) ) $f['billing']['billing_email']['required'] = false;
	return $f;
} );
add_filter( 'default_checkout_billing_country', function () { return 'MA'; } );
