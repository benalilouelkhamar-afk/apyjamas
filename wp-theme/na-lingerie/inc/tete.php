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

/* Affiche une grille de produits à partir de leurs slugs */
function na_grille( $slugs ) {
	if ( ! function_exists( 'wc_get_product' ) ) return;
	global $post, $product;
	$ancien = $post;
	echo '<ul class="grille products">';
	foreach ( $slugs as $slug ) {
		$p = get_page_by_path( $slug, OBJECT, 'product' );
		if ( ! $p ) continue;
		$post = $p; setup_postdata( $post );
		$product = wc_get_product( $p->ID );
		wc_get_template_part( 'content', 'product' );
	}
	echo '</ul>';
	$post = $ancien; wp_reset_postdata();
}
function na_cat_url( $slug ) {
	$t = get_term_by( 'slug', $slug, 'product_cat' );
	return $t ? get_term_link( $t ) : home_url( '/categorie-produit/' . $slug . '/' );
}
