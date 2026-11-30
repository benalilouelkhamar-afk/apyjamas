<?php
/* En-tête de page réutilisable : na_tete( 'Titre <em>x</em>', 'عربي', 'Fil' ) */
if ( ! defined( 'ABSPATH' ) ) exit;
function na_tete( $titre, $ar = '', $fil = '' ) { ?>
	<div class="page-tete">
		<?php if ( $fil ) : ?><p class="fil"><?php echo esc_html( $fil ); ?></p><?php endif; ?>
		<h1><?php echo wp_kses( $titre, array( 'em' => array() ) ); ?></h1>
		<?php if ( $ar ) : ?><span class="ar"><?php echo esc_html( $ar ); ?></span><?php endif; ?>
	</div>
<?php }

/* Affiche une grille de produits à partir de leurs slugs (dans cet ordre) */
function na_grille( $slugs ) {
	$ids = array();
	foreach ( $slugs as $slug ) {
		$p = get_page_by_path( $slug, OBJECT, 'product' );
		if ( $p && 'publish' === $p->post_status ) $ids[] = $p->ID;
	}
	na_grille_ids( $ids );
}

/* Affiche une grille de produits à partir de leurs identifiants */
function na_grille_ids( $ids ) {
	if ( ! function_exists( 'wc_get_product' ) || ! $ids ) return;
	global $post, $product;
	$ancien = $post;
	echo '<ul class="grille products">';
	foreach ( $ids as $id ) {
		$post = get_post( $id );
		if ( ! $post ) continue;
		setup_postdata( $post );
		$product = wc_get_product( $id );
		wc_get_template_part( 'content', 'product' );
	}
	echo '</ul>';
	$post = $ancien;
	wp_reset_postdata();
}

/* Coups de cœur : produits « vedette » WooCommerce, sinon la sélection par défaut */
function na_vedettes( $defaut, $nb = 4 ) {
	$ids = function_exists( 'wc_get_featured_product_ids' ) ? array_slice( wc_get_featured_product_ids(), 0, $nb ) : array();
	$ids ? na_grille_ids( $ids ) : na_grille( $defaut );
}
function na_cat_url( $slug ) {
	$t = get_term_by( 'slug', $slug, 'product_cat' );
	return $t ? get_term_link( $t ) : home_url( '/categorie-produit/' . $slug . '/' );
}

/* Lien d'une page du thème (marche avec tous les réglages de permaliens) */
function na_page_url( $slug ) {
	$p = get_page_by_path( $slug );
	return $p ? get_permalink( $p ) : home_url( '/' . $slug . '/' );
}
