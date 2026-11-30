<?php if ( ! defined( 'ABSPATH' ) ) exit;
$cats = array( 'nuit' => 'Nuisettes & Pyjamas', 'soiree' => 'Robes de soirée', 'raqs' => 'Badla Raqs Sharqi', 'saidi' => 'Badla Saïdi' );
?>
<footer class="pied"><div class="wrap">
	<div class="pied__haut">
		<div>
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="logo"><?php echo na_icone( 'couronne' ); ?><b>N&amp;A</b><small>Lingerie &amp; Belly Dance</small></a>
			<p style="margin-top:1.2rem;max-width:300px">Lingerie, nuisettes et tenues de danse orientale. <?php echo esc_html( na_opt( 'na_slogan' ) ); ?>.</p>
			<p class="ar" style="margin-top:.8rem;color:var(--or)">دلّعي راسك 👑</p>
		</div>
		<div><h4>Collections</h4><ul>
			<?php foreach ( $cats as $slug => $nom ) :
				$t = get_term_by( 'slug', $slug, 'product_cat' );
				$url = $t ? get_term_link( $t ) : home_url( '/categorie-produit/' . $slug . '/' ); ?>
				<li><a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $nom ); ?></a></li>
			<?php endforeach; ?>
		</ul></div>
		<div><h4>Aide</h4><ul>
			<li><a href="<?php echo esc_url( na_page_url( 'contact' ) . '#faq' ); ?>">Livraison &amp; paiement</a></li>
			<li><a href="<?php echo esc_url( na_page_url( 'contact' ) . '#faq' ); ?>">Guide des tailles</a></li>
			<li><a href="<?php echo esc_url( na_page_url( 'contact' ) . '#gros' ); ?>">Vente en gros</a></li>
			<li><a href="<?php echo esc_url( na_page_url( 'showroom' ) ); ?>">Notre showroom</a></li>
		</ul></div>
		<div><h4>Nous écrire</h4><ul>
			<li><a href="<?php echo esc_url( na_wa( 'Salam N&A 👋' ) ); ?>" target="_blank" rel="noopener">WhatsApp <?php echo esc_html( na_opt( 'na_wa_affiche' ) ); ?></a></li>
			<li><a href="<?php echo esc_url( na_opt( 'na_instagram' ) ); ?>" target="_blank" rel="noopener">@n_apyjamas</a></li>
			<li>Livraison partout au Maroc 🇲🇦</li>
		</ul></div>
	</div>
	<div class="pied__bas"><span>© <?php echo esc_html( date( 'Y' ) ); ?> N&amp;A Store — tous droits réservés</span><span><?php echo esc_html( na_opt( 'na_slogan' ) ); ?></span></div>
</div></footer>
<a class="wa-flottant" href="<?php echo esc_url( na_wa( 'Salam N&A, je voudrais une information 🙂' ) ); ?>" target="_blank" rel="noopener" aria-label="WhatsApp"><?php echo na_icone( 'wa' ); ?></a>
<?php wp_footer(); ?>
</body>
</html>
