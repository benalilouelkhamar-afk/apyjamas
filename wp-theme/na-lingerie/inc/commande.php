<?php
/**
 * Commande N&A : formulaire adapté au Maroc, statuts de suivi,
 * page de remerciement, suivi de commande et outils d'administration.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/* ================================================================
 * Statuts de commande
 *   Nouvelle (processing) → Confirmée → Expédiée → Livrée (completed)
 * ================================================================ */
function na_statuts_perso() {
	return array(
		'wc-confirmee' => _x( 'Confirmée', 'Statut de commande', 'na-lingerie' ),
		'wc-expediee'  => _x( 'Expédiée', 'Statut de commande', 'na-lingerie' ),
	);
}

add_action( 'init', function () {
	foreach ( na_statuts_perso() as $slug => $nom ) {
		register_post_status( $slug, array(
			'label'                     => $nom,
			'public'                    => false,
			'exclude_from_search'       => false,
			'show_in_admin_all_list'    => true,
			'show_in_admin_status_list' => true,
			/* translators: %s: nombre de commandes */
			'label_count'               => _n_noop( $nom . ' <span class="count">(%s)</span>', $nom . ' <span class="count">(%s)</span>', 'na-lingerie' ),
		) );
	}
} );

/* les statuts s'insèrent juste après « En cours » */
add_filter( 'wc_order_statuses', function ( $statuts ) {
	$res = array();
	foreach ( $statuts as $k => $v ) {
		$res[ $k ] = 'wc-processing' === $k ? 'Nouvelle (à confirmer)' : $v;
		if ( 'wc-processing' === $k ) $res = array_merge( $res, na_statuts_perso() );
	}
	if ( isset( $res['wc-completed'] ) ) $res['wc-completed'] = 'Livrée';
	return $res;
} );

/* comptés dans les rapports et considérés comme commandes en cours */
add_filter( 'woocommerce_reports_order_statuses', function ( $s ) {
	return is_array( $s ) ? array_unique( array_merge( $s, array( 'confirmee', 'expediee' ) ) ) : $s;
} );
add_filter( 'woocommerce_valid_order_statuses_for_cancel', function ( $s ) {
	return array_merge( $s, array( 'processing' ) );
} );

/* actions groupées dans la liste des commandes */
foreach ( array( 'bulk_actions-edit-shop_order', 'bulk_actions-woocommerce_page_wc-orders' ) as $hook ) {
	add_filter( $hook, function ( $actions ) {
		$res = array();
		foreach ( $actions as $k => $v ) {
			$res[ $k ] = $v;
			if ( 'mark_processing' === $k ) {
				$res['mark_confirmee'] = 'Passer en « Confirmée »';
				$res['mark_expediee']  = 'Passer en « Expédiée »';
			}
		}
		if ( ! isset( $res['mark_confirmee'] ) ) {
			$res['mark_confirmee'] = 'Passer en « Confirmée »';
			$res['mark_expediee']  = 'Passer en « Expédiée »';
		}
		return $res;
	} );
}

/* numéro de commande lisible : NA-1024 */
add_filter( 'woocommerce_order_number', function ( $numero ) {
	return 'NA-' . $numero;
} );

/* ================================================================
 * Téléphone marocain
 * ================================================================ */
function na_tel_normalise( $tel ) {
	$c = preg_replace( '/\D/', '', (string) $tel );
	if ( 0 === strpos( $c, '00212' ) ) $c = substr( $c, 5 );
	elseif ( 0 === strpos( $c, '212' ) ) $c = substr( $c, 3 );
	if ( 9 === strlen( $c ) ) $c = '0' . $c;
	return $c;
}
function na_tel_valide( $tel ) {
	return (bool) preg_match( '/^0[5-7]\d{8}$/', na_tel_normalise( $tel ) );
}
function na_tel_international( $tel ) {
	return '212' . substr( na_tel_normalise( $tel ), 1 );
}

function na_villes() {
	return array( 'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès', 'Oujda', 'Kénitra', 'Tétouan', 'Salé', 'Témara', 'El Jadida', 'Nador', 'Béni Mellal', 'Mohammedia', 'Safi', 'Khouribga', 'Laâyoune', 'Dakhla' );
}

/* ================================================================
 * Formulaire de commande (classique) : simple et adapté au Maroc
 * ================================================================ */
add_filter( 'woocommerce_checkout_fields', function ( $f ) {
	foreach ( array( 'billing_company', 'billing_address_2', 'billing_postcode', 'billing_state', 'billing_last_name' ) as $k ) {
		unset( $f['billing'][ $k ] );
	}
	$f['billing']['billing_first_name'] = array_merge( $f['billing']['billing_first_name'] ?? array(), array(
		'label' => 'Nom complet', 'placeholder' => 'Prénom et nom', 'class' => array( 'form-row-wide' ), 'priority' => 10, 'required' => true,
	) );
	$f['billing']['billing_phone'] = array_merge( $f['billing']['billing_phone'] ?? array(), array(
		'label' => 'Téléphone (WhatsApp de préférence)', 'placeholder' => '06 12 34 56 78', 'class' => array( 'form-row-wide' ), 'priority' => 20, 'required' => true,
	) );
	$f['billing']['billing_city'] = array_merge( $f['billing']['billing_city'] ?? array(), array(
		'label' => 'Ville', 'placeholder' => 'Casablanca, Rabat…', 'class' => array( 'form-row-wide' ), 'priority' => 30, 'required' => true,
		'custom_attributes' => array( 'list' => 'na-villes', 'autocomplete' => 'address-level2' ),
	) );
	$f['billing']['billing_address_1'] = array_merge( $f['billing']['billing_address_1'] ?? array(), array(
		'label' => 'Adresse de livraison', 'placeholder' => 'Quartier, rue, numéro, repère…', 'class' => array( 'form-row-wide' ), 'priority' => 40, 'required' => true,
	) );
	if ( isset( $f['billing']['billing_email'] ) ) {
		$f['billing']['billing_email']['required'] = false;
		$f['billing']['billing_email']['label']    = 'Email (facultatif)';
		$f['billing']['billing_email']['priority'] = 50;
	}
	if ( isset( $f['billing']['billing_country'] ) ) $f['billing']['billing_country']['priority'] = 60;
	if ( isset( $f['order']['order_comments'] ) ) {
		$f['order']['order_comments']['label']       = 'Précisions (taille, couleur, horaire…)';
		$f['order']['order_comments']['placeholder'] = 'Facultatif';
	}
	return $f;
} );

/* pas de prénom/nom séparés : le nom complet suffit */
add_filter( 'woocommerce_billing_fields', function ( $f ) {
	if ( isset( $f['billing_last_name'] ) ) $f['billing_last_name']['required'] = false;
	return $f;
} );
add_filter( 'default_checkout_billing_country', function () { return 'MA'; } );

/* liste de villes proposées */
add_action( 'woocommerce_after_checkout_billing_form', function () {
	echo '<datalist id="na-villes">';
	foreach ( na_villes() as $v ) echo '<option value="' . esc_attr( $v ) . '">';
	echo '</datalist>';
} );

/* contrôle du numéro et enregistrement au format 06XXXXXXXX */
add_action( 'woocommerce_after_checkout_validation', function ( $data, $errors ) {
	if ( ! empty( $data['billing_phone'] ) && ! na_tel_valide( $data['billing_phone'] ) ) {
		$errors->add( 'billing_phone', 'Numéro de téléphone marocain invalide (ex. 06 12 34 56 78).' );
	}
}, 10, 2 );
add_action( 'woocommerce_checkout_create_order', function ( $order ) {
	$order->set_billing_phone( na_tel_normalise( $order->get_billing_phone() ) );
	if ( ! $order->get_billing_country() ) $order->set_billing_country( 'MA' );
} );

/* paiement à la livraison : la commande arrive en « Nouvelle (à confirmer) » */
add_filter( 'woocommerce_cod_process_payment_order_status', function () { return 'processing'; } );

/* ================================================================
 * Page de remerciement
 * ================================================================ */
add_action( 'woocommerce_thankyou', function ( $order_id ) {
	$order = wc_get_order( $order_id );
	if ( ! $order ) return;
	$lignes = array();
	foreach ( $order->get_items() as $item ) {
		$lignes[] = '• ' . $item->get_name() . ' x' . $item->get_quantity();
	}
	$msg = "Salam N&A 👋 Je confirme ma commande " . $order->get_order_number() . " :\n" . implode( "\n", $lignes ) . "\nTotal : " . wp_strip_all_tags( wc_price( $order->get_total() ) );
	$suivi = add_query_arg( array( 'ref' => $order->get_order_number() ), na_page_url( 'suivi' ) );
	echo '<div class="na-merci">';
	echo '<p>Merci ' . esc_html( $order->get_billing_first_name() ) . ' 🌸 Nous vous appelons très vite au <b>' . esc_html( $order->get_billing_phone() ) . '</b> pour confirmer la taille et la livraison. Vous payez à la réception.</p>';
	printf( '<div class="na-merci__actions"><a class="btn btn--wa" target="_blank" rel="noopener" href="%s">%s Confirmer sur WhatsApp</a><a class="btn btn--ligne" href="%s">Suivre ma commande</a></div>', esc_url( na_wa( $msg ) ), na_icone( 'wa' ), esc_url( $suivi ) );
	echo '</div>';
}, 5 );

/* ================================================================
 * Suivi de commande : [na_suivi] (référence + téléphone)
 * ================================================================ */
function na_suivi_etat( $statut ) {
	$etapes = array( 'processing' => 0, 'on-hold' => 0, 'pending' => 0, 'confirmee' => 1, 'expediee' => 2, 'completed' => 3 );
	return $etapes[ $statut ] ?? -1;
}

function na_suivi_html() {
	$ref = isset( $_REQUEST['ref'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['ref'] ) ) : '';
	$tel = isset( $_POST['tel'] ) ? sanitize_text_field( wp_unslash( $_POST['tel'] ) ) : '';
	$order = null; $erreur = '';

	if ( $ref && $tel ) {
		if ( ! isset( $_POST['na_suivi_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['na_suivi_nonce'] ) ), 'na_suivi' ) ) {
			$erreur = 'La page a expiré, recommencez.';
		} else {
			$id = absint( preg_replace( '/\D/', '', $ref ) );
			$o  = $id ? wc_get_order( $id ) : null;
			if ( $o && ! is_a( $o, 'WC_Order_Refund' ) && na_tel_normalise( $o->get_billing_phone() ) === na_tel_normalise( $tel ) ) {
				$order = $o;
			} else {
				$erreur = 'Aucune commande ne correspond à cette référence et ce numéro.';
			}
		}
	}

	ob_start(); ?>
	<div class="suivi">
		<form class="form" method="post">
			<?php wp_nonce_field( 'na_suivi', 'na_suivi_nonce' ); ?>
			<label>Référence<input name="ref" required placeholder="NA-1024" value="<?php echo esc_attr( $ref ); ?>"></label>
			<label>Téléphone utilisé<input name="tel" type="tel" required value="<?php echo esc_attr( $tel ); ?>"></label>
			<button class="btn btn--noir btn--plein">Rechercher</button>
			<?php if ( $erreur ) : ?><p class="erreur"><?php echo esc_html( $erreur ); ?></p><?php endif; ?>
		</form>
		<?php if ( $order ) :
			$etat = na_suivi_etat( $order->get_status() ); ?>
			<div class="suivi__res">
				<h2>Commande <?php echo esc_html( $order->get_order_number() ); ?></h2>
				<p class="suivi__date">Passée le <?php echo esc_html( wc_format_datetime( $order->get_date_created(), 'j F Y' ) ); ?> · <?php echo esc_html( $order->get_billing_city() ); ?></p>
				<?php if ( in_array( $order->get_status(), array( 'cancelled', 'failed', 'refunded' ), true ) ) : ?>
					<p class="erreur">Cette commande a été annulée.</p>
				<?php else : ?>
					<ol class="etapes">
						<?php foreach ( array( 'Nouvelle', 'Confirmée', 'Expédiée', 'Livrée' ) as $i => $nom ) : ?>
							<li class="<?php echo $i <= $etat ? 'fait' : ''; ?>"><span></span><?php echo esc_html( $nom ); ?></li>
						<?php endforeach; ?>
					</ol>
				<?php endif; ?>
				<ul class="suivi__lignes">
					<?php foreach ( $order->get_items() as $item ) :
						$p = $item->get_product();
						$meta = wp_strip_all_tags( wc_display_item_meta( $item, array( 'echo' => false, 'separator' => ' · ', 'before' => '', 'after' => '' ) ) ); ?>
						<li>
							<?php echo $p ? $p->get_image( 'thumbnail' ) : ''; ?>
							<div><b><?php echo esc_html( $item->get_name() ); ?></b><small><?php echo esc_html( trim( $meta . ' · Qté ' . $item->get_quantity(), ' ·' ) ); ?></small></div>
							<span><?php echo wp_kses_post( wc_price( $item->get_total() ) ); ?></span>
						</li>
					<?php endforeach; ?>
				</ul>
				<p class="suivi__total"><span>Total à payer à la livraison</span><b><?php echo wp_kses_post( wc_price( $order->get_total() ) ); ?></b></p>
			</div>
		<?php endif; ?>
	</div>
	<?php
	return ob_get_clean();
}
add_shortcode( 'na_suivi', 'na_suivi_html' );

/* ================================================================
 * Administration
 * ================================================================ */

/* champ « Badge » dans la fiche produit (onglet Général) */
add_action( 'woocommerce_product_options_general_product_data', function () {
	woocommerce_wp_select( array(
		'id'          => '_na_badge',
		'label'       => 'Badge N&A',
		'options'     => array( '' => 'Aucun (Promo s\'affiche seul en solde)', 'Nouveau' => 'Nouveau', 'Best-seller' => 'Best-seller', 'Fait main' => 'Fait main' ),
		'desc_tip'    => true,
		'description' => 'Petite étiquette affichée sur la photo du produit.',
	) );
} );
add_action( 'woocommerce_admin_process_product_object', function ( $product ) {
	if ( isset( $_POST['_na_badge'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification -- vérifié par WooCommerce
		$product->update_meta_data( '_na_badge', sanitize_text_field( wp_unslash( $_POST['_na_badge'] ) ) );
	}
} );

/* colonne Téléphone / WhatsApp dans la liste des commandes (HPOS et ancien stockage) */
function na_colonne_tel( $cols ) {
	$res = array();
	foreach ( $cols as $k => $v ) {
		$res[ $k ] = $v;
		if ( 'order_number' === $k ) $res['na_tel'] = 'Téléphone';
	}
	return $res;
}
function na_colonne_tel_contenu( $col, $order ) {
	if ( 'na_tel' !== $col ) return;
	$order = is_a( $order, 'WC_Order' ) ? $order : wc_get_order( $order );
	if ( ! $order || ! $order->get_billing_phone() ) return;
	$tel = $order->get_billing_phone();
	printf(
		'%s<br><small>%s</small> <a href="%s" target="_blank" rel="noopener" style="color:#1f8f4e">WhatsApp ↗</a>',
		esc_html( $tel ), esc_html( $order->get_billing_city() ),
		esc_url( 'https://wa.me/' . na_tel_international( $tel ) . '?text=' . rawurlencode( 'Salam ' . $order->get_billing_first_name() . ' 👋 Ici N&A, au sujet de votre commande ' . $order->get_order_number() . '.' ) )
	);
}
add_filter( 'manage_woocommerce_page_wc-orders_columns', 'na_colonne_tel' );
add_action( 'manage_woocommerce_page_wc-orders_custom_column', 'na_colonne_tel_contenu', 10, 2 );
add_filter( 'manage_edit-shop_order_columns', 'na_colonne_tel' );
add_action( 'manage_shop_order_posts_custom_column', function ( $col, $post_id ) { na_colonne_tel_contenu( $col, $post_id ); }, 10, 2 );

/* bouton WhatsApp dans le détail d'une commande */
add_action( 'woocommerce_admin_order_data_after_billing_address', function ( $order ) {
	if ( ! $order->get_billing_phone() ) return;
	$msg = 'Salam ' . $order->get_billing_first_name() . ' 👋 Ici N&A. Nous confirmons votre commande ' . $order->get_order_number() . ' (' . wp_strip_all_tags( wc_price( $order->get_total() ) ) . '). Livraison à ' . $order->get_billing_city() . ', paiement à la réception.';
	printf( '<p><a class="button" target="_blank" rel="noopener" href="%s">Écrire sur WhatsApp</a></p>', esc_url( 'https://wa.me/' . na_tel_international( $order->get_billing_phone() ) . '?text=' . rawurlencode( $msg ) ) );
} );
