<?php
/* Page « Raqs Sharqi » (slug raqs-sharqi) : présentation + badlas raqs et saïdi */
get_header(); ?>
<main>
	<section class="raqs raqs--page"><div class="wrap">
		<div>
			<span class="surtitre">Collection Raqs Sharqi</span>
			<h1 class="raqs__titre">Brodées à la main, <em>faites pour danser.</em></h1>
			<span class="ar">تحفة فنية لعاشقات التميز والفخامة 👑</span>
			<p>Badlas professionnelles en perles et cristal, modèles à franges dorées, et notre badla saïdi rayée lamée, revenue à la demande générale. Chaque pièce peut être ajustée à vos mesures.</p>
			<ul class="details">
				<li><b>✦</b><span>Pièces « Professional » : prix et délais sur WhatsApp.</span></li>
				<li><b>✦</b><span>Modèles standard expédiés sous 48 h.</span></li>
				<li><b>✦</b><span>Accessoires assortis : colliers plastron, voiles, jarretières.</span></li>
			</ul>
			<a class="btn btn--wa" href="<?php echo esc_url( na_wa( 'Salam N&A, je cherche une badla de danse. Pouvez-vous me conseiller ?' ) ); ?>" target="_blank" rel="noopener"><?php echo na_icone( 'wa' ); ?> Être conseillée sur WhatsApp</a>
		</div>
		<div class="raqs__visuel"><img class="vitrine vitrine--carre" src="<?php echo na_img( 'boutique/vitrine-saidi.webp' ); ?>" alt="Vitrine des badlas saïdi au showroom N&amp;A"></div>
	</div></section>
	<section><div class="wrap">
		<div class="titre"><h2>Toute la <em>collection</em></h2><p>Badlas de scène, modèles à franges et badla saïdi.</p></div>
		<?php
		if ( function_exists( 'wc_get_products' ) ) {
			$ids = wc_get_products( array( 'status' => 'publish', 'limit' => -1, 'category' => array( 'raqs', 'saidi' ), 'orderby' => 'menu_order', 'order' => 'ASC', 'return' => 'ids' ) );
			na_grille_ids( $ids );
		}
		?>
	</div></section>
</main>
<?php get_footer();
