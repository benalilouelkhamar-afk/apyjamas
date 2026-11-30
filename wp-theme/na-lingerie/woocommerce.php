<?php
/* Gabarit WooCommerce (boutique, catégories, fiche produit) */
get_header();
$ar = array( 'nuit' => 'ملابس النوم', 'soiree' => 'فساتين السهرة', 'raqs' => 'بدلات الرقص الشرقي', 'saidi' => 'البدلة الصعيدية' );
?>
<main>
<?php if ( is_product() ) : ?>
	<div class="wrap na-fiche"><?php woocommerce_breadcrumb( array( 'wrap_before' => '<p class="fil">', 'wrap_after' => '</p>', 'delimiter' => ' / ' ) ); woocommerce_content(); ?></div>
<?php else :
	$titre = 'La <em>boutique</em>'; $sous = 'كل المنتجات';
	if ( is_search() ) {
		$titre = 'Résultats pour <em>' . esc_html( get_search_query() ) . '</em>';
		$sous  = '';
	} elseif ( is_product_category() ) {
		$t = get_queried_object();
		$titre = esc_html( $t->name );
		$sous  = $ar[ $t->slug ] ?? '';
	}
	na_tete( $titre, $sous, 'Accueil / Boutique' ); ?>
	<section class="boutique"><div class="wrap">
		<div class="filtres">
			<div class="filtres__cats">
				<a class="<?php echo is_shop() ? 'actif' : ''; ?>" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>">Tout</a>
				<?php foreach ( get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => true, 'exclude' => get_option( 'default_product_cat' ) ) ) as $c ) : ?>
					<a class="<?php echo is_product_category( $c->slug ) ? 'actif' : ''; ?>" href="<?php echo esc_url( get_term_link( $c ) ); ?>"><?php echo esc_html( $c->name ); ?></a>
				<?php endforeach; ?>
			</div>
			<div class="na-tri">
				<form role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>" class="na-recherche">
					<input class="recherche" type="search" name="s" placeholder="Rechercher…" value="<?php echo esc_attr( get_search_query() ); ?>" aria-label="Rechercher un produit">
					<input type="hidden" name="post_type" value="product">
				</form>
				<?php woocommerce_catalog_ordering(); ?>
			</div>
		</div>
		<?php
		if ( woocommerce_product_loop() ) {
			woocommerce_product_loop_start();
			while ( have_posts() ) { the_post(); wc_get_template_part( 'content', 'product' ); }
			woocommerce_product_loop_end();
			woocommerce_pagination();
		} else {
			do_action( 'woocommerce_no_products_found' );
		}
		?>
	</div></section>
<?php endif; ?>
</main>
<?php get_footer();
