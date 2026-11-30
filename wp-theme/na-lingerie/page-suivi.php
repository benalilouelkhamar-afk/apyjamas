<?php
/* Page « Suivi de commande » (slug suivi) */
get_header(); ?>
<main>
	<?php na_tete( 'Suivre ma <em>commande</em>', 'تتبع طلبك', 'Accueil / Suivi' ); ?>
	<section><div class="wrap">
		<?php echo function_exists( 'na_suivi_html' ) ? na_suivi_html() : '<p>Activez WooCommerce pour le suivi des commandes.</p>'; // phpcs:ignore WordPress.Security.EscapeOutput -- HTML échappé dans na_suivi_html ?>
	</div></section>
</main>
<?php get_footer();
