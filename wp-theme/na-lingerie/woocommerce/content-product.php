<?php
/**
 * Carte produit N&A (remplace la carte WooCommerce par défaut).
 * @version 9.4.0
 */
defined( 'ABSPATH' ) || exit;
global $product;
if ( empty( $product ) || ! $product->is_visible() ) return;
$ids  = $product->get_gallery_image_ids();
$cats = wc_get_product_category_list( $product->get_id(), ', ' );
?>
<li <?php wc_product_class( 'carte revele', $product ); ?>>
	<div class="carte__media">
		<a href="<?php the_permalink(); ?>" class="carte__img">
			<?php echo na_badge( $product ); ?>
			<?php echo $product->get_image( 'woocommerce_thumbnail', array( 'loading' => 'lazy' ) ); ?>
			<?php if ( $ids ) echo wp_get_attachment_image( $ids[0], 'woocommerce_thumbnail', false, array( 'loading' => 'lazy', 'alt' => '' ) ); ?>
		</a>
		<?php if ( $product->get_price() === '' || $product->is_type( 'variable' ) ) : ?>
			<a class="carte__ajout" href="<?php the_permalink(); ?>" style="text-align:center">Choisir</a>
		<?php else :
			woocommerce_template_loop_add_to_cart( array( 'class' => 'carte__ajout add_to_cart_button ajax_add_to_cart' ) );
		endif; ?>
	</div>
	<div class="carte__info">
		<span class="cat"><?php echo wp_strip_all_tags( $cats ); ?></span>
		<h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
		<div class="prix"><?php echo $product->get_price_html(); ?></div>
	</div>
</li>
