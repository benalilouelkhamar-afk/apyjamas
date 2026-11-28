<?php if ( ! defined( 'ABSPATH' ) ) exit; ?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 28'><path fill='%23c98a8f' d='M3 24h38v3H3zM4 22 1 6l11 8 10-13 10 13 11-8-3 16z'/></svg>">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open();
$bandeau = array( 'Livraison partout au Maroc', 'Paiement à la livraison', 'Emballage discret', 'Commandes en gros sur WhatsApp', 'Badlas brodées à la main' );
$n = function_exists( 'WC' ) && WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
$panier = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : '#';
?>
<div class="bandeau"><div class="bandeau__piste"><?php foreach ( array_merge( $bandeau, $bandeau ) as $t ) echo '<span>' . esc_html( $t ) . '</span>'; ?></div></div>
<header class="entete"><div class="wrap">
	<nav class="nav" id="nav" aria-label="Menu principal">
		<?php
		if ( has_nav_menu( 'principal' ) ) {
			wp_nav_menu( array( 'theme_location' => 'principal', 'container' => false, 'items_wrap' => '%3$s', 'depth' => 1, 'walker' => new class extends Walker_Nav_Menu {
				function start_el( &$o, $item, $depth = 0, $args = null, $id = 0 ) {
					$actif = in_array( 'current-menu-item', (array) $item->classes, true ) ? ' class="actif"' : '';
					$o .= '<a href="' . esc_url( $item->url ) . '"' . $actif . '>' . esc_html( $item->title ) . '</a>';
				}
				function end_el( &$o, $item, $depth = 0, $args = null ) {}
			} ) );
		} else {
			na_menu_secours();
		}
		?>
	</nav>
	<button class="burger" aria-label="Menu" aria-controls="nav"><span></span><span></span><span></span></button>
	<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="logo" aria-label="<?php bloginfo( 'name' ); ?>"><?php echo na_icone( 'couronne' ); ?><b>N&amp;A</b><small>Lingerie &amp; Belly Dance</small></a>
	<div class="outils">
		<a class="cache-m" href="<?php echo esc_url( na_opt( 'na_instagram' ) ); ?>" target="_blank" rel="noopener">Instagram</a>
		<a href="<?php echo esc_url( $panier ); ?>" class="panier-btn" aria-label="Panier"><?php echo na_icone( 'sac' ); ?><span class="cache-m">Panier</span><i class="na-compteur" style="<?php echo $n ? '' : 'display:none'; ?>"><?php echo (int) $n; ?></i></a>
	</div>
</div></header>
