<?php
/**
 * Tableau de bord N&A dans wp-admin : menu « N&A Boutique ».
 * Tableau de bord, commandes, produits, codes promo et réglages, aux couleurs de la marque.
 * Toutes les données viennent de WooCommerce (rien n'est dupliqué).
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'NA_ADM_CAP', 'manage_woocommerce' );

/* ================================================================
 * Menu
 * ================================================================ */
add_action( 'admin_menu', function () {
	$attente = function_exists( 'wc_orders_count' ) ? (int) wc_orders_count( 'processing' ) : 0;
	$bulle   = $attente ? ' <span class="awaiting-mod">' . $attente . '</span>' : '';
	$icone   = 'data:image/svg+xml;base64,' . base64_encode( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 28"><path fill="black" d="M3 24h38v3H3zM4 22 1 6l11 8 10-13 10 13 11-8-3 16z"/></svg>' );

	add_menu_page( 'N&A Boutique', 'N&A Boutique' . $bulle, NA_ADM_CAP, 'na-admin', 'na_adm_page', $icone, 2 );
	$pages = array(
		'na-admin'     => 'Tableau de bord',
		'na-commandes' => 'Commandes' . $bulle,
		'na-produits'  => 'Produits',
		'na-promos'    => 'Codes promo',
		'na-reglages'  => 'Réglages',
	);
	foreach ( $pages as $slug => $titre ) {
		add_submenu_page( 'na-admin', wp_strip_all_tags( $titre ) . ' — N&A', $titre, NA_ADM_CAP, $slug, 'na_adm_page' );
	}
}, 9 );

/* après connexion, la gérante arrive directement sur le tableau N&A */
add_filter( 'login_redirect', function ( $to, $demande, $user ) {
	if ( $user instanceof WP_User && user_can( $user, NA_ADM_CAP ) && ( ! $demande || admin_url() === $demande ) ) {
		return admin_url( 'admin.php?page=na-admin' );
	}
	return $to;
}, 10, 3 );

add_action( 'admin_enqueue_scripts', function ( $hook ) {
	if ( false === strpos( (string) $hook, 'na-' ) ) return;
	wp_enqueue_style( 'na-fonts', 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Jost:wght@300;400;500&display=swap', array(), null );
	wp_enqueue_style( 'na-admin', NA_URI . '/assets/css/admin-na.css', array(), NA_VER );
} );

/* ================================================================
 * Outils
 * ================================================================ */
function na_adm_url( $page, $args = array() ) {
	return add_query_arg( $args, admin_url( 'admin.php?page=' . $page ) );
}
function na_adm_dh( $n ) {
	return number_format_i18n( (float) $n, 0 ) . ' DH';
}
function na_adm_statuts() {
	return array(
		'processing' => 'Nouvelle',
		'confirmee'  => 'Confirmée',
		'expediee'   => 'Expédiée',
		'completed'  => 'Livrée',
		'cancelled'  => 'Annulée',
	);
}
/* statut suivant dans le parcours d'une commande */
function na_adm_suivant( $statut ) {
	$suite = array( 'pending' => 'processing', 'on-hold' => 'processing', 'processing' => 'confirmee', 'confirmee' => 'expediee', 'expediee' => 'completed' );
	return $suite[ $statut ] ?? '';
}
function na_adm_badge_statut( $statut ) {
	$noms = na_adm_statuts() + array( 'pending' => 'En attente', 'on-hold' => 'En attente', 'refunded' => 'Remboursée', 'failed' => 'Échouée' );
	return '<span class="na-statut na-statut--' . esc_attr( $statut ) . '">' . esc_html( $noms[ $statut ] ?? $statut ) . '</span>';
}
function na_adm_wa( $order, $texte = '' ) {
	$tel = $order->get_billing_phone();
	if ( ! $tel || ! function_exists( 'na_tel_international' ) ) return '';
	$texte = $texte ?: 'Salam ' . $order->get_billing_first_name() . ' 👋 Ici N&A, au sujet de votre commande ' . $order->get_order_number() . '.';
	return 'https://wa.me/' . na_tel_international( $tel ) . '?text=' . rawurlencode( $texte );
}
function na_adm_notice() {
	if ( empty( $_GET['na_ok'] ) ) return; // phpcs:ignore WordPress.Security.NonceVerification
	echo '<div class="na-ok">' . esc_html( sanitize_text_field( wp_unslash( $_GET['na_ok'] ) ) ) . '</div>'; // phpcs:ignore WordPress.Security.NonceVerification
}
function na_adm_retour( $page, $msg, $args = array() ) {
	wp_safe_redirect( na_adm_url( $page, array_merge( $args, array( 'na_ok' => rawurlencode( $msg ) ) ) ) );
	exit;
}
/* revient sur la page d'où vient l'action, avec un message */
function na_adm_retour_ref( $page, $msg ) {
	$ref = wp_get_referer();
	wp_safe_redirect( add_query_arg( 'na_ok', rawurlencode( $msg ), $ref ? remove_query_arg( 'na_ok', $ref ) : na_adm_url( $page ) ) );
	exit;
}
function na_adm_form( $action, $champs = array() ) {
	echo '<input type="hidden" name="action" value="' . esc_attr( $action ) . '">';
	wp_nonce_field( $action );
	foreach ( $champs as $k => $v ) echo '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( $v ) . '">';
}
function na_adm_verifie( $action ) {
	if ( ! current_user_can( NA_ADM_CAP ) ) wp_die( 'Accès refusé.' );
	check_admin_referer( $action );
}

/* commandes « valides » : tout sauf annulées / échouées / brouillons */
function na_adm_statuts_valides() {
	return array( 'processing', 'confirmee', 'expediee', 'completed', 'on-hold' );
}

/* ================================================================
 * Page (cadre commun)
 * ================================================================ */
function na_adm_page() {
	if ( ! class_exists( 'WooCommerce' ) ) {
		echo '<div class="wrap"><h1>N&amp;A Boutique</h1><p>Installez et activez WooCommerce pour utiliser le tableau de bord.</p></div>';
		return;
	}
	$page = isset( $_GET['page'] ) ? sanitize_key( $_GET['page'] ) : 'na-admin'; // phpcs:ignore WordPress.Security.NonceVerification
	$nav  = array(
		'na-admin'     => array( '◇', 'Tableau de bord' ),
		'na-commandes' => array( '▤', 'Commandes' ),
		'na-produits'  => array( '◈', 'Produits' ),
		'na-promos'    => array( '%', 'Codes promo' ),
		'na-reglages'  => array( '⚙', 'Réglages' ),
	);
	$attente = (int) wc_orders_count( 'processing' );
	echo '<div class="na-adm">';
	echo '<div class="na-adm__haut"><div class="na-adm__logo"><svg viewBox="0 0 44 28" aria-hidden="true"><path fill="currentColor" d="M3 24h38v3H3zM4 22 1 6l11 8 10-13 10 13 11-8-3 16z"/></svg><b>N&amp;A</b><small>Administration</small></div><nav>';
	foreach ( $nav as $slug => $n ) {
		printf(
			'<a href="%s" class="%s"><span>%s</span>%s%s</a>',
			esc_url( na_adm_url( $slug ) ), $page === $slug ? 'actif' : '', esc_html( $n[0] ), esc_html( $n[1] ),
			( 'na-commandes' === $slug && $attente ) ? '<em>' . $attente . '</em>' : ''
		);
	}
	echo '</nav><a class="na-adm__site" href="' . esc_url( home_url( '/' ) ) . '" target="_blank" rel="noopener">↗ Voir la boutique</a></div>';
	echo '<div class="na-adm__main">';
	na_adm_notice();
	switch ( $page ) {
		case 'na-commandes': na_adm_commandes(); break;
		case 'na-produits':  na_adm_produits(); break;
		case 'na-promos':    na_adm_promos(); break;
		case 'na-reglages':  na_adm_reglages(); break;
		default:             na_adm_tableau();
	}
	echo '</div></div>';
}

/* ================================================================
 * Tableau de bord
 * ================================================================ */
function na_adm_tableau() {
	$debut_mois = strtotime( wp_date( 'Y-m-01 00:00:00' ) . ' ' . wp_timezone_string() );
	$depuis     = strtotime( '-13 days', strtotime( wp_date( 'Y-m-d 00:00:00' ) . ' ' . wp_timezone_string() ) );

	$recentes = wc_get_orders( array( 'limit' => 500, 'status' => na_adm_statuts_valides(), 'date_created' => '>=' . min( $debut_mois, $depuis ), 'orderby' => 'date', 'order' => 'DESC' ) );
	$ca_mois  = 0; $serie = array();
	for ( $i = 0; $i < 14; $i++ ) $serie[ wp_date( 'Y-m-d', $depuis + $i * DAY_IN_SECONDS ) ] = array( 0, 0 );
	foreach ( $recentes as $o ) {
		$t = $o->get_date_created() ? $o->get_date_created()->getTimestamp() : 0;
		if ( $t >= $debut_mois ) $ca_mois += (float) $o->get_total();
		$j = wp_date( 'Y-m-d', $t );
		if ( isset( $serie[ $j ] ) ) { $serie[ $j ][0] += (float) $o->get_total(); $serie[ $j ][1]++; }
	}

	/* top produits (90 derniers jours) */
	$top = array();
	foreach ( wc_get_orders( array( 'limit' => 300, 'status' => na_adm_statuts_valides(), 'date_created' => '>=' . strtotime( '-90 days' ) ) ) as $o ) {
		foreach ( $o->get_items() as $it ) {
			$n = $it->get_name();
			$n = preg_replace( '/ - .*$/', '', $n );
			if ( ! isset( $top[ $n ] ) ) $top[ $n ] = array( 0, 0 );
			$top[ $n ][0] += $it->get_quantity();
			$top[ $n ][1] += (float) $it->get_total();
		}
	}
	uasort( $top, function ( $a, $b ) { return $b[0] <=> $a[0]; } );
	$top = array_slice( $top, 0, 5, true );

	/* stock bas */
	$bas = array();
	foreach ( wc_get_products( array( 'status' => 'publish', 'limit' => -1 ) ) as $p ) {
		if ( $p->managing_stock() && (int) $p->get_stock_quantity() <= 3 ) $bas[] = $p;
	}
	usort( $bas, function ( $a, $b ) { return (int) $a->get_stock_quantity() <=> (int) $b->get_stock_quantity(); } );

	$nb_produits = (int) wp_count_posts( 'product' )->publish;
	$attente     = (int) wc_orders_count( 'processing' );
	$total_cmd   = 0;
	foreach ( array_keys( wc_get_order_statuses() ) as $s ) $total_cmd += (int) wc_orders_count( str_replace( 'wc-', '', $s ) );
	$livrees = (int) wc_orders_count( 'completed' );
	?>
	<div class="na-tete"><h1>Bonjour 👋</h1><div><a class="na-btn" href="<?php echo esc_url( admin_url( 'post-new.php?post_type=product' ) ); ?>">+ Nouveau produit</a></div></div>
	<div class="na-kpis">
		<div class="na-kpi"><span>Chiffre d'affaires du mois</span><b><?php echo esc_html( na_adm_dh( $ca_mois ) ); ?></b><small><?php echo esc_html( wp_date( 'F Y' ) ); ?></small></div>
		<div class="na-kpi"><span>Commandes</span><b><?php echo (int) $total_cmd; ?></b><small><?php echo (int) $livrees; ?> livrée(s)</small></div>
		<div class="na-kpi <?php echo $attente ? 'na-kpi--alerte' : ''; ?>"><span>À confirmer</span><b><?php echo (int) $attente; ?></b><small><a href="<?php echo esc_url( na_adm_url( 'na-commandes', array( 'statut' => 'processing' ) ) ); ?>">Voir les nouvelles →</a></small></div>
		<div class="na-kpi"><span>Produits en ligne</span><b><?php echo (int) $nb_produits; ?></b><small><?php echo count( $bas ); ?> en stock bas</small></div>
	</div>
	<div class="na-grille2">
		<div class="na-carte">
			<h2>Ventes des 14 derniers jours</h2>
			<?php $max = max( 1, max( array_map( function ( $d ) { return $d[0]; }, $serie ) ) ); ?>
			<div class="na-barres">
				<?php foreach ( $serie as $jour => $d ) : ?>
					<div class="na-barre" title="<?php echo esc_attr( wp_date( 'j M', strtotime( $jour ) ) . ' : ' . na_adm_dh( $d[0] ) . ' (' . $d[1] . ' commande(s))' ); ?>"><i style="height:<?php echo esc_attr( round( $d[0] / $max * 100 ) ); ?>%"></i><small><?php echo esc_html( substr( $jour, 8 ) ); ?></small></div>
				<?php endforeach; ?>
			</div>
		</div>
		<div class="na-carte">
			<h2>Meilleures ventes <small>90 jours</small></h2>
			<?php if ( ! $top ) : ?><p class="na-vide">Les meilleures ventes apparaîtront ici.</p><?php else : ?>
				<table class="na-tab"><?php foreach ( $top as $nom => $t ) : ?><tr><td><?php echo esc_html( $nom ); ?></td><td><b><?php echo (int) $t[0]; ?></b> vendu(s)</td><td><?php echo esc_html( na_adm_dh( $t[1] ) ); ?></td></tr><?php endforeach; ?></table>
			<?php endif; ?>
		</div>
	</div>
	<div class="na-grille2">
		<div class="na-carte na-carte--plein">
			<h2>Dernières commandes <a href="<?php echo esc_url( na_adm_url( 'na-commandes' ) ); ?>">Tout voir →</a></h2>
			<?php na_adm_table_commandes( wc_get_orders( array( 'limit' => 6, 'orderby' => 'date', 'order' => 'DESC', 'type' => 'shop_order' ) ) ); ?>
		</div>
		<div class="na-carte">
			<h2>Stock bas <a href="<?php echo esc_url( na_adm_url( 'na-produits' ) ); ?>">Produits →</a></h2>
			<?php if ( ! $bas ) : ?><p class="na-vide">Tout est en stock ✔</p><?php else : ?>
				<table class="na-tab"><?php foreach ( array_slice( $bas, 0, 6 ) as $p ) : ?><tr><td><a href="<?php echo esc_url( get_edit_post_link( $p->get_id() ) ); ?>"><?php echo esc_html( $p->get_name() ); ?></a></td><td><b class="<?php echo (int) $p->get_stock_quantity() <= 0 ? 'na-rouge' : 'na-orange'; ?>"><?php echo (int) $p->get_stock_quantity(); ?></b></td></tr><?php endforeach; ?></table>
			<?php endif; ?>
		</div>
	</div>
	<?php
}

/* ================================================================
 * Commandes
 * ================================================================ */
function na_adm_table_commandes( $commandes, $actions = false ) {
	if ( ! $commandes ) { echo '<p class="na-vide">Aucune commande.</p>'; return; }
	echo '<table class="na-tab na-tab--liste"><thead><tr><th>Réf</th><th>Date</th><th>Cliente</th><th>Articles</th><th>Total</th><th>Statut</th>' . ( $actions ? '<th></th>' : '' ) . '</tr></thead><tbody>';
	foreach ( $commandes as $o ) {
		if ( ! is_a( $o, 'WC_Order' ) || is_a( $o, 'WC_Order_Refund' ) ) continue;
		$articles = array();
		foreach ( $o->get_items() as $it ) $articles[] = $it->get_name() . ' ×' . $it->get_quantity();
		$suivant = na_adm_suivant( $o->get_status() );
		echo '<tr>';
		printf( '<td><a href="%s"><b>%s</b></a></td>', esc_url( $o->get_edit_order_url() ), esc_html( $o->get_order_number() ) );
		printf( '<td><small>%s</small></td>', esc_html( $o->get_date_created() ? wc_format_datetime( $o->get_date_created(), 'j M, H:i' ) : '' ) );
		printf( '<td>%s<br><small>%s · %s</small></td>', esc_html( $o->get_formatted_billing_full_name() ), esc_html( $o->get_billing_phone() ), esc_html( $o->get_billing_city() ) );
		printf( '<td><small>%s</small></td>', esc_html( implode( ', ', $articles ) ) );
		printf( '<td>%s</td>', esc_html( na_adm_dh( $o->get_total() ) ) );
		echo '<td>' . na_adm_badge_statut( $o->get_status() ) . '</td>'; // phpcs:ignore WordPress.Security.EscapeOutput
		if ( $actions ) {
			echo '<td class="na-actions">';
			if ( $wa = na_adm_wa( $o ) ) printf( '<a class="na-btn na-btn--wa" href="%s" target="_blank" rel="noopener">WhatsApp</a>', esc_url( $wa ) );
			if ( $suivant ) {
				echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
				na_adm_form( 'na_statut', array( 'id' => $o->get_id(), 'statut' => $suivant ) );
				echo '<button class="na-btn na-btn--noir">→ ' . esc_html( na_adm_statuts()[ $suivant ] ) . '</button></form>';
			}
			if ( in_array( $o->get_status(), array( 'processing', 'confirmee', 'pending', 'on-hold' ), true ) ) {
				echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" onsubmit="return confirm(\'Annuler cette commande ? Le stock sera remis.\')">';
				na_adm_form( 'na_statut', array( 'id' => $o->get_id(), 'statut' => 'cancelled' ) );
				echo '<button class="na-lien-rouge">Annuler</button></form>';
			}
			echo '</td>';
		}
		echo '</tr>';
	}
	echo '</tbody></table>';
}

function na_adm_commandes() {
	// phpcs:disable WordPress.Security.NonceVerification
	$statut = isset( $_GET['statut'] ) ? sanitize_key( $_GET['statut'] ) : '';
	$q      = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : '';
	$page   = max( 1, absint( $_GET['p'] ?? 1 ) );
	// phpcs:enable
	$args = array( 'limit' => 30, 'paged' => $page, 'paginate' => true, 'orderby' => 'date', 'order' => 'DESC', 'type' => 'shop_order' );
	$args['status'] = $statut && isset( na_adm_statuts()[ $statut ] ) ? array( $statut ) : array_keys( wc_get_order_statuses() );

	if ( $q ) {
		$id = absint( preg_replace( '/\D/', '', $q ) );
		$trouve = array();
		if ( preg_match( '/^\s*NA-?\d+\s*$/i', $q ) && ( $o = wc_get_order( $id ) ) ) {
			$trouve[] = $o;
		} else {
			$cherche = strtolower( $q );
			$tel     = preg_replace( '/\D/', '', $q );
			foreach ( wc_get_orders( array_merge( $args, array( 'limit' => 300, 'paged' => 1, 'paginate' => false ) ) ) as $o ) {
				$texte = strtolower( $o->get_formatted_billing_full_name() . ' ' . $o->get_billing_city() );
				if ( false !== strpos( $texte, $cherche ) || ( strlen( $tel ) >= 4 && false !== strpos( preg_replace( '/\D/', '', $o->get_billing_phone() ), $tel ) ) ) $trouve[] = $o;
			}
		}
		$res = (object) array( 'orders' => $trouve, 'max_num_pages' => 1, 'total' => count( $trouve ) );
	} else {
		$res = wc_get_orders( $args );
	}
	?>
	<div class="na-tete"><h1>Commandes</h1><div><a class="na-btn na-btn--ligne" href="<?php echo esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=na_export&statut=' . $statut ), 'na_export' ) ); ?>">Exporter CSV</a></div></div>
	<div class="na-filtres">
		<div class="na-onglets">
			<a class="<?php echo $statut ? '' : 'actif'; ?>" href="<?php echo esc_url( na_adm_url( 'na-commandes' ) ); ?>">Toutes</a>
			<?php foreach ( na_adm_statuts() as $k => $nom ) : $n = (int) wc_orders_count( $k ); ?>
				<a class="<?php echo $statut === $k ? 'actif' : ''; ?>" href="<?php echo esc_url( na_adm_url( 'na-commandes', array( 'statut' => $k ) ) ); ?>"><?php echo esc_html( $nom ); ?> <small><?php echo (int) $n; ?></small></a>
			<?php endforeach; ?>
		</div>
		<form method="get"><input type="hidden" name="page" value="na-commandes"><?php if ( $statut ) : ?><input type="hidden" name="statut" value="<?php echo esc_attr( $statut ); ?>"><?php endif; ?><input type="search" name="q" value="<?php echo esc_attr( $q ); ?>" placeholder="Réf, nom, téléphone, ville…"></form>
	</div>
	<div class="na-carte na-carte--plein"><?php na_adm_table_commandes( $res->orders, true ); ?></div>
	<?php if ( $res->max_num_pages > 1 ) : ?>
		<div class="na-pages"><?php for ( $i = 1; $i <= $res->max_num_pages; $i++ ) : ?>
			<a class="<?php echo $i === $page ? 'actif' : ''; ?>" href="<?php echo esc_url( na_adm_url( 'na-commandes', array_filter( array( 'statut' => $statut, 'p' => $i ) ) ) ); ?>"><?php echo (int) $i; ?></a>
		<?php endfor; ?></div>
	<?php endif;
}

add_action( 'admin_post_na_statut', function () {
	na_adm_verifie( 'na_statut' );
	$o      = wc_get_order( absint( $_POST['id'] ?? 0 ) );
	$statut = sanitize_key( $_POST['statut'] ?? '' );
	if ( $o && isset( na_adm_statuts()[ $statut ] ) ) {
		$o->update_status( $statut, 'Statut changé depuis le tableau N&A.' );
		na_adm_retour_ref( 'na-commandes', 'Commande ' . $o->get_order_number() . ' : ' . na_adm_statuts()[ $statut ] );
	}
	na_adm_retour( 'na-commandes', 'Rien à changer.' );
} );

add_action( 'admin_post_na_export', function () {
	if ( ! current_user_can( NA_ADM_CAP ) ) wp_die( 'Accès refusé.' );
	check_admin_referer( 'na_export' );
	$statut = sanitize_key( $_GET['statut'] ?? '' );
	$orders = wc_get_orders( array( 'limit' => -1, 'type' => 'shop_order', 'orderby' => 'date', 'order' => 'DESC', 'status' => $statut ? array( $statut ) : array_keys( wc_get_order_statuses() ) ) );
	header( 'Content-Type: text/csv; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename=commandes-na-' . gmdate( 'Y-m-d' ) . '.csv' );
	$f = fopen( 'php://output', 'w' );
	fwrite( $f, "\xEF\xBB\xBF" );
	fputcsv( $f, array( 'Réf', 'Date', 'Cliente', 'Téléphone', 'Ville', 'Adresse', 'Articles', 'Total', 'Statut' ), ';' );
	foreach ( $orders as $o ) {
		$a = array();
		foreach ( $o->get_items() as $it ) $a[] = $it->get_name() . ' x' . $it->get_quantity();
		fputcsv( $f, array( $o->get_order_number(), $o->get_date_created() ? $o->get_date_created()->date( 'Y-m-d H:i' ) : '', $o->get_formatted_billing_full_name(), $o->get_billing_phone(), $o->get_billing_city(), $o->get_billing_address_1(), implode( ' | ', $a ), $o->get_total(), wc_get_order_status_name( $o->get_status() ) ), ';' );
	}
	fclose( $f );
	exit;
} );

/* ================================================================
 * Produits
 * ================================================================ */
function na_adm_produits() {
	$cat = isset( $_GET['cat'] ) ? sanitize_title( wp_unslash( $_GET['cat'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	$args = array( 'status' => array( 'publish', 'draft', 'private' ), 'limit' => -1, 'orderby' => 'menu_order', 'order' => 'ASC' );
	if ( $cat ) $args['category'] = array( $cat );
	$produits = wc_get_products( $args );
	$cats = get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false, 'exclude' => get_option( 'default_product_cat' ) ) );
	?>
	<div class="na-tete"><h1>Produits</h1><div><a class="na-btn" href="<?php echo esc_url( admin_url( 'post-new.php?post_type=product' ) ); ?>">+ Nouveau produit</a></div></div>
	<div class="na-filtres"><div class="na-onglets">
		<a class="<?php echo $cat ? '' : 'actif'; ?>" href="<?php echo esc_url( na_adm_url( 'na-produits' ) ); ?>">Tous</a>
		<?php foreach ( $cats as $c ) : ?><a class="<?php echo $cat === $c->slug ? 'actif' : ''; ?>" href="<?php echo esc_url( na_adm_url( 'na-produits', array( 'cat' => $c->slug ) ) ); ?>"><?php echo esc_html( $c->name ); ?></a><?php endforeach; ?>
	</div></div>
	<div class="na-carte na-carte--plein">
		<?php if ( ! $produits ) : ?><p class="na-vide">Aucun produit.</p><?php else : ?>
		<table class="na-tab na-tab--liste">
			<thead><tr><th></th><th>Produit</th><th>Prix</th><th>Stock</th><th>Badge</th><th>En ligne</th><th>Vedette</th></tr></thead>
			<tbody>
			<?php foreach ( $produits as $p ) :
				$badge = $p->get_meta( '_na_badge' ); ?>
				<tr class="<?php echo 'publish' === $p->get_status() ? '' : 'na-inactif'; ?>">
					<td><?php echo $p->get_image( array( 48, 60 ), array( 'class' => 'na-vignette' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></td>
					<td><a href="<?php echo esc_url( get_edit_post_link( $p->get_id() ) ); ?>"><b><?php echo esc_html( $p->get_name() ); ?></b></a><br><small><?php echo esc_html( wp_strip_all_tags( wc_get_product_category_list( $p->get_id(), ', ' ) ) ); ?></small></td>
					<td><?php echo '' === $p->get_price() ? '<small>Sur WhatsApp</small>' : wp_kses_post( $p->get_price_html() ); ?></td>
					<td>
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="na-stock">
							<?php na_adm_form( 'na_produit', array( 'id' => $p->get_id(), 'faire' => 'stock' ) ); ?>
							<input type="number" min="0" name="stock" value="<?php echo esc_attr( $p->managing_stock() ? (int) $p->get_stock_quantity() : '' ); ?>" placeholder="∞" class="<?php echo $p->managing_stock() && $p->get_stock_quantity() <= 3 ? 'na-alerte' : ''; ?>">
							<button class="na-btn na-btn--mini">OK</button>
						</form>
					</td>
					<td>
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
							<?php na_adm_form( 'na_produit', array( 'id' => $p->get_id(), 'faire' => 'badge' ) ); ?>
							<select name="badge" onchange="this.form.submit()">
								<?php foreach ( array( '' => '—', 'Nouveau' => 'Nouveau', 'Best-seller' => 'Best-seller', 'Fait main' => 'Fait main' ) as $k => $v ) : ?>
									<option value="<?php echo esc_attr( $k ); ?>" <?php selected( $badge, $k ); ?>><?php echo esc_html( $v ); ?></option>
								<?php endforeach; ?>
							</select>
						</form>
					</td>
					<td><?php na_adm_bascule( $p, 'en_ligne', 'publish' === $p->get_status() ); ?></td>
					<td><?php na_adm_bascule( $p, 'vedette', $p->get_featured(), '★' ); ?></td>
				</tr>
			<?php endforeach; ?>
			</tbody>
		</table>
		<?php endif; ?>
	</div>
	<?php
}
function na_adm_bascule( $p, $faire, $on, $texte = '' ) {
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
	na_adm_form( 'na_produit', array( 'id' => $p->get_id(), 'faire' => $faire ) );
	printf( '<button class="%s" aria-pressed="%s" title="%s">%s</button></form>', $texte ? 'na-etoile' . ( $on ? ' on' : '' ) : 'na-inter' . ( $on ? ' on' : '' ), $on ? 'true' : 'false', 'vedette' === $faire ? 'Coup de cœur (accueil)' : 'En ligne', esc_html( $texte ) );
}

add_action( 'admin_post_na_produit', function () {
	na_adm_verifie( 'na_produit' );
	$p = wc_get_product( absint( $_POST['id'] ?? 0 ) );
	if ( ! $p ) na_adm_retour( 'na-produits', 'Produit introuvable.' );
	switch ( sanitize_key( $_POST['faire'] ?? '' ) ) {
		case 'stock':
			$v = isset( $_POST['stock'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['stock'] ) ) ) : '';
			if ( '' === $v ) { $p->set_manage_stock( false ); $p->set_stock_status( 'instock' ); }
			else { $p->set_manage_stock( true ); $p->set_stock_quantity( max( 0, (int) $v ) ); }
			$p->save();
			$msg = 'Stock mis à jour : ' . $p->get_name();
			break;
		case 'badge':
			$p->update_meta_data( '_na_badge', sanitize_text_field( wp_unslash( $_POST['badge'] ?? '' ) ) );
			$p->save();
			$msg = 'Badge mis à jour : ' . $p->get_name();
			break;
		case 'en_ligne':
			$p->set_status( 'publish' === $p->get_status() ? 'draft' : 'publish' );
			$p->save();
			$msg = $p->get_name() . ( 'publish' === $p->get_status() ? ' est en ligne' : ' est masqué' );
			break;
		case 'vedette':
			$p->set_featured( ! $p->get_featured() );
			$p->save();
			$msg = $p->get_name() . ( $p->get_featured() ? ' ajouté aux coups de cœur' : ' retiré des coups de cœur' );
			break;
		default:
			$msg = 'Rien à changer.';
	}
	na_adm_retour_ref( 'na-produits', $msg );
} );

/* ================================================================
 * Codes promo
 * ================================================================ */
function na_adm_promos() {
	$codes = get_posts( array( 'post_type' => 'shop_coupon', 'post_status' => array( 'publish', 'draft' ), 'numberposts' => 100 ) );
	?>
	<div class="na-tete"><h1>Codes promo</h1></div>
	<div class="na-grille2">
		<div class="na-carte na-carte--plein">
			<?php if ( ! $codes ) : ?><p class="na-vide">Aucun code promo.</p><?php else : ?>
			<table class="na-tab na-tab--liste"><thead><tr><th>Code</th><th>Remise</th><th>Minimum</th><th>Utilisations</th><th>Actif</th><th></th></tr></thead><tbody>
			<?php foreach ( $codes as $post ) :
				$c = new WC_Coupon( $post->ID );
				$on = 'publish' === $post->post_status; ?>
				<tr class="<?php echo $on ? '' : 'na-inactif'; ?>">
					<td><b><?php echo esc_html( strtoupper( $c->get_code() ) ); ?></b></td>
					<td><?php echo 'percent' === $c->get_discount_type() ? esc_html( (float) $c->get_amount() . ' %' ) : esc_html( na_adm_dh( $c->get_amount() ) ); ?></td>
					<td><?php echo $c->get_minimum_amount() ? esc_html( na_adm_dh( $c->get_minimum_amount() ) ) : '—'; ?></td>
					<td><?php echo (int) $c->get_usage_count(); ?></td>
					<td><form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><?php na_adm_form( 'na_promo', array( 'id' => $post->ID, 'faire' => 'basculer' ) ); ?><button class="na-inter<?php echo $on ? ' on' : ''; ?>" aria-pressed="<?php echo $on ? 'true' : 'false'; ?>" title="Actif"></button></form></td>
					<td><form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" onsubmit="return confirm('Supprimer ce code ?')"><?php na_adm_form( 'na_promo', array( 'id' => $post->ID, 'faire' => 'supprimer' ) ); ?><button class="na-lien-rouge">Supprimer</button></form></td>
				</tr>
			<?php endforeach; ?>
			</tbody></table>
			<?php endif; ?>
		</div>
		<form class="na-carte na-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<?php na_adm_form( 'na_promo', array( 'faire' => 'creer' ) ); ?>
			<h2>Nouveau code</h2>
			<label>Code<input name="code" required pattern="[A-Za-z0-9_\-]{3,30}" placeholder="RAMADAN15" style="text-transform:uppercase"></label>
			<label>Type<select name="type"><option value="percent">Pourcentage</option><option value="fixed_cart">Montant fixe (DH)</option></select></label>
			<label>Valeur<input name="valeur" type="number" min="1" required value="10"></label>
			<label>Achat minimum (DH)<input name="minimum" type="number" min="0" value="0"></label>
			<button class="na-btn na-btn--noir">Créer le code</button>
		</form>
	</div>
	<?php
}

add_action( 'admin_post_na_promo', function () {
	na_adm_verifie( 'na_promo' );
	$faire = sanitize_key( $_POST['faire'] ?? '' );
	if ( 'creer' === $faire ) {
		$code = strtolower( preg_replace( '/[^A-Za-z0-9_-]/', '', sanitize_text_field( wp_unslash( $_POST['code'] ?? '' ) ) ) );
		if ( strlen( $code ) < 3 ) na_adm_retour( 'na-promos', 'Code invalide (3 à 30 lettres ou chiffres).' );
		if ( wc_get_coupon_id_by_code( $code ) ) na_adm_retour( 'na-promos', 'Ce code existe déjà.' );
		$type = 'fixed_cart' === ( $_POST['type'] ?? '' ) ? 'fixed_cart' : 'percent';
		$val  = max( 1, (int) ( $_POST['valeur'] ?? 0 ) );
		if ( 'percent' === $type ) $val = min( 90, $val );
		$c = new WC_Coupon();
		$c->set_code( $code );
		$c->set_discount_type( $type );
		$c->set_amount( $val );
		$c->set_minimum_amount( max( 0, (int) ( $_POST['minimum'] ?? 0 ) ) );
		$c->save();
		na_adm_retour( 'na-promos', 'Code ' . strtoupper( $code ) . ' créé' );
	}
	$id = absint( $_POST['id'] ?? 0 );
	if ( 'shop_coupon' !== get_post_type( $id ) ) na_adm_retour( 'na-promos', 'Code introuvable.' );
	if ( 'basculer' === $faire ) {
		wp_update_post( array( 'ID' => $id, 'post_status' => 'publish' === get_post_status( $id ) ? 'draft' : 'publish' ) );
		na_adm_retour( 'na-promos', 'Code mis à jour' );
	}
	if ( 'supprimer' === $faire ) {
		wp_trash_post( $id );
		na_adm_retour( 'na-promos', 'Code supprimé (dans la corbeille)' );
	}
	na_adm_retour( 'na-promos', 'Rien à changer.' );
} );

/* ================================================================
 * Réglages : contact, bandeau, livraison
 * ================================================================ */
function na_adm_livraison() {
	$res = array( 'frais' => '', 'offert' => '', 'zone' => false );
	if ( ! class_exists( 'WC_Shipping_Zones' ) ) return $res;
	foreach ( WC_Shipping_Zones::get_zones() as $z ) {
		foreach ( $z['shipping_methods'] as $m ) {
			if ( 'flat_rate' === $m->id && '' === $res['frais'] ) { $res['frais'] = $m->get_option( 'cost' ); $res['zone'] = true; }
			if ( 'free_shipping' === $m->id && '' === $res['offert'] ) { $res['offert'] = 'yes' === $m->enabled ? $m->get_option( 'min_amount' ) : ''; $res['zone'] = true; }
		}
	}
	return $res;
}

function na_adm_reglages() {
	$l = na_adm_livraison();
	?>
	<div class="na-tete"><h1>Réglages</h1></div>
	<form class="na-grille2" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<?php na_adm_form( 'na_reglages' ); ?>
		<div class="na-carte na-form">
			<h2>Boutique</h2>
			<label>Numéro WhatsApp <small>format international, ex. 212660700499</small><input name="na_whatsapp" value="<?php echo esc_attr( na_opt( 'na_whatsapp' ) ); ?>"></label>
			<label>Numéro affiché<input name="na_wa_affiche" value="<?php echo esc_attr( na_opt( 'na_wa_affiche' ) ); ?>"></label>
			<label>Lien Instagram<input name="na_instagram" type="url" value="<?php echo esc_attr( na_opt( 'na_instagram' ) ); ?>"></label>
			<label>Slogan<input name="na_slogan" value="<?php echo esc_attr( na_opt( 'na_slogan' ) ); ?>"></label>
			<label>Messages du bandeau <small>un par ligne</small><textarea name="na_bandeau" rows="5"><?php echo esc_textarea( implode( "\n", na_bandeau() ) ); ?></textarea></label>
		</div>
		<div class="na-carte na-form">
			<h2>Livraison</h2>
			<?php if ( ! $l['zone'] ) : ?><p class="na-vide">Aucune zone de livraison : lancez Apparence > Contenu N&amp;A > Importer, ou créez une zone « Maroc » dans WooCommerce.</p><?php endif; ?>
			<label>Frais de livraison (DH)<input name="frais" type="number" min="0" value="<?php echo esc_attr( $l['frais'] ); ?>"></label>
			<label>Livraison offerte dès (DH) <small>vide = jamais</small><input name="offert" type="number" min="0" value="<?php echo esc_attr( $l['offert'] ); ?>"></label>
			<p><button class="na-btn na-btn--noir">Enregistrer</button></p>
			<p class="na-petit">Pour aller plus loin : <a href="<?php echo esc_url( admin_url( 'admin.php?page=wc-settings' ) ); ?>">réglages WooCommerce</a> · <a href="<?php echo esc_url( admin_url( 'profile.php' ) ); ?>">changer mon mot de passe</a></p>
		</div>
	</form>
	<?php
}

add_action( 'admin_post_na_reglages', function () {
	na_adm_verifie( 'na_reglages' );
	foreach ( array( 'na_whatsapp', 'na_wa_affiche', 'na_slogan' ) as $k ) {
		if ( isset( $_POST[ $k ] ) ) set_theme_mod( $k, sanitize_text_field( wp_unslash( $_POST[ $k ] ) ) );
	}
	if ( isset( $_POST['na_whatsapp'] ) ) set_theme_mod( 'na_whatsapp', preg_replace( '/\D/', '', sanitize_text_field( wp_unslash( $_POST['na_whatsapp'] ) ) ) );
	if ( isset( $_POST['na_instagram'] ) ) set_theme_mod( 'na_instagram', esc_url_raw( wp_unslash( $_POST['na_instagram'] ) ) );
	if ( isset( $_POST['na_bandeau'] ) ) {
		$lignes = array_filter( array_map( 'sanitize_text_field', explode( "\n", wp_unslash( $_POST['na_bandeau'] ) ) ) );
		set_theme_mod( 'na_bandeau', implode( "\n", $lignes ) );
	}
	if ( class_exists( 'WC_Shipping_Zones' ) ) {
		$frais  = isset( $_POST['frais'] ) ? (string) max( 0, (int) $_POST['frais'] ) : null;
		$offert = isset( $_POST['offert'] ) && '' !== $_POST['offert'] ? (string) max( 0, (int) $_POST['offert'] ) : '';
		foreach ( WC_Shipping_Zones::get_zones() as $z ) {
			foreach ( $z['shipping_methods'] as $m ) {
				$cle = 'woocommerce_' . $m->id . '_' . $m->instance_id . '_settings';
				$opt = (array) get_option( $cle, array() );
				if ( 'flat_rate' === $m->id && null !== $frais ) { $opt['cost'] = $frais; update_option( $cle, $opt ); }
				if ( 'free_shipping' === $m->id ) {
					/* vide = pas de livraison offerte : on désactive la méthode */
					if ( '' !== $offert ) { $opt['min_amount'] = $offert; $opt['requires'] = 'min_amount'; update_option( $cle, $opt ); }
					global $wpdb;
					$wpdb->update( $wpdb->prefix . 'woocommerce_shipping_zone_methods', array( 'is_enabled' => '' === $offert ? 0 : 1 ), array( 'instance_id' => $m->instance_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				}
			}
		}
		WC_Cache_Helper::get_transient_version( 'shipping', true );
	}
	na_adm_retour( 'na-reglages', 'Réglages enregistrés ✔' );
} );
