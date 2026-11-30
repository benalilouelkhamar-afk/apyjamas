<?php
/* Accueil N&A */
get_header();
$shop = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
$univers = array(
	array( 'nuit',   'Nuisettes & Pyjamas', 'ملابس النوم',     'produits/nuisette-dentelle-ivoire.webp', 'Dentelle, satin et tulle pour des nuits douces.' ),
	array( 'soiree', 'Robes de soirée',     'فساتين السهرة',   'produits/robe-lacets-bordeaux.webp',     'Coupes près du corps, fentes et lacets.' ),
	array( 'raqs',   'Badla Raqs Sharqi',   'بدلات الرقص',     'produits/badla-perles-ivoire.webp',      'Brodées main : perles, cristal et pièces dorées.' ),
	array( 'saidi',  'Badla Saïdi',         'البدلة الصعيدية', 'produits/badla-saidi-bordeaux.webp',     'La rayée lamée, « محبوبة الجماهير ».' ),
);
$mos = array( 'badla-perles-ivoire', 'robe-voile-noire', 'babydoll-plumes', 'badla-ciel-or', 'robe-leopard-franges', 'badla-rouge-cristal' );
?>
<main>
	<section class="heros" style="padding:0">
		<div class="wrap">
			<div>
				<span class="surtitre">Lingerie · Nuit · Raqs Sharqi</span>
				<h1>Le jour, <em>sitt ed-dar.</em><br>La nuit, la reine.</h1>
				<span class="ar">فالنهار ستّ الدار، وفالليل ملكة الدار 👑</span>
				<p>Nuisettes en dentelle, robes qui épousent la silhouette et badlas brodées perle par perle. Choisies pour vous plaire, à des prix qui restent doux.</p>
				<div class="actions">
					<a href="<?php echo esc_url( $shop ); ?>" class="btn btn--or">Découvrir la boutique</a>
					<a href="<?php echo esc_url( na_page_url( 'raqs-sharqi' ) ); ?>" class="btn">Collection Raqs Sharqi</a>
				</div>
				<div class="heros__chiffres">
					<div><b>54K</b><span>clientes sur Instagram</span></div>
					<div><b>810+</b><span>modèles publiés</span></div>
					<div><b>🇲🇦</b><span>livré partout</span></div>
				</div>
			</div>
			<div class="heros__photos">
				<div class="niche niche--1"><img src="<?php echo na_img( 'produits/robe-rose-fendue.webp' ); ?>" alt="Robe rose fendue N&A"></div>
				<div class="niche niche--2"><img src="<?php echo na_img( 'produits/nuisette-dentelle-ivoire.webp' ); ?>" alt="Nuisette dentelle ivoire et peignoir"></div>
				<svg class="heros__sceau" viewBox="0 0 120 120" aria-hidden="true">
					<defs><path id="cercle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs>
					<text font-family="Jost" font-size="9.4" letter-spacing="3.4" fill="currentColor"><textPath href="#cercle">SEXY · CONFORTABLE · ABORDABLE ·</textPath></text>
					<path transform="translate(44 48) scale(.75)" fill="currentColor" d="M3 24h38v3H3zM4 22 1 6l11 8 10-13 10 13 11-8-3 16z"/>
				</svg>
			</div>
		</div>
	</section>

	<section><div class="wrap">
		<div class="titre"><h2>Quatre <em>univers</em>,<br>une seule boutique</h2><p>De la nuisette du quotidien à la tenue de scène, tout se commande en deux minutes sur WhatsApp.</p></div>
		<div class="univers">
			<?php foreach ( $univers as $u ) : ?>
				<a href="<?php echo esc_url( na_cat_url( $u[0] ) ); ?>" class="revele"><img src="<?php echo na_img( $u[3] ); ?>" alt="<?php echo esc_attr( $u[1] ); ?>" loading="lazy">
					<div class="legende"><span class="ar"><?php echo esc_html( $u[2] ); ?></span><h3><?php echo esc_html( $u[1] ); ?></h3><p><?php echo esc_html( $u[4] ); ?></p></div></a>
			<?php endforeach; ?>
		</div>
	</div></section>

	<div class="confiance"><div class="wrap">
		<div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 8h17v14H2zM19 13h6l4 5v4h-10z"/><circle cx="8" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg><div><h4>Livraison partout au Maroc</h4><p>De Tanger à Laâyoune, chez vous.</p></div></div>
		<div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="8" width="26" height="17" rx="1"/><circle cx="16" cy="16.5" r="3.5"/></svg><div><h4>Paiement à la livraison</h4><p>Vous payez quand vous recevez.</p></div></div>
		<div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="9" width="24" height="17"/><path d="m4 9 12 9 12-9"/></svg><div><h4>Colis discret</h4><p>Emballage neutre, sans mention.</p></div></div>
		<div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M16 4l3.5 7.5L28 13l-6 6 1.5 8.5L16 23.5 8.5 27.5 10 19l-6-6 8.5-1.5z"/></svg><div><h4>Conseil taille</h4><p>On vous répond sur WhatsApp.</p></div></div>
	</div></div>

	<section><div class="wrap">
		<div class="titre"><h2>Les <em>coups de cœur</em></h2><a class="lien" href="<?php echo esc_url( $shop ); ?>">Toute la boutique</a></div>
		<?php na_vedettes( array( 'peignoir-tulle-blanc', 'robe-lacets-bordeaux', 'nuisette-dentelle-ivoire', 'badla-saidi-bordeaux' ) ); ?>
	</div></section>

	<section class="raqs"><div class="wrap">
		<div class="raqs__visuel revele">
			<img class="vitrine" src="<?php echo na_img( 'boutique/vitrine-raqs.webp' ); ?>" alt="Vitrine des badlas de danse au showroom N&A">
			<img class="vignette" src="<?php echo na_img( 'produits/badla-ciel-or.webp' ); ?>" alt="Badla bleu ciel et or">
		</div>
		<div class="revele">
			<span class="surtitre">Professional &amp; handmade</span>
			<h2>Des badlas qui <em>brillent</em> avant même la musique.</h2>
			<span class="ar">بدلة رقص شرقي مصنوعة يدوياً بتفاصيل اللؤلؤ والكريستال</span>
			<p>Chaque badla de la collection passe par la main d'une brodeuse : perles, cristaux, pièces dorées cousues une à une. Pour la scène, un mariage, ou juste pour vous.</p>
			<ul class="details">
				<li><b>01</b><span>Soutien-gorge structuré, ajusté à votre taille avant l'envoi.</span></li>
				<li><b>02</b><span>Ceinture rebrodée, franges et chaînettes qui suivent chaque mouvement.</span></li>
				<li><b>03</b><span>Jupe en voile fluide, fentes hautes, coloris au choix.</span></li>
			</ul>
			<a href="<?php echo esc_url( na_page_url( 'raqs-sharqi' ) ); ?>" class="btn btn--or">Voir la collection</a>
		</div>
	</div></section>

	<section><div class="wrap">
		<div class="titre"><h2>Pour vos <em>soirées</em></h2><a class="lien" href="<?php echo esc_url( na_cat_url( 'soiree' ) ); ?>">Toutes les robes</a></div>
		<?php na_grille( array( 'robe-voile-noire', 'robe-leopard-franges', 'robe-noire-dos-nu', 'robe-sable-asymetrique' ) ); ?>
	</div></section>

	<div class="citation"><div class="wrap">
		<blockquote>« Nos vidéos sont réelles, nos pièces aussi : ce que vous voyez en story, c'est ce que vous recevez. »</blockquote>
		<span class="ar">راه فيديوهاتنا REAL ماشي AI 😏❤️‍🔥</span>
		<small>— L'équipe N&amp;A</small>
	</div></div>

	<section style="padding-top:0"><div class="wrap">
		<div class="insta-tete"><span class="surtitre">Sur Instagram</span><h2>Suivez <a href="<?php echo esc_url( na_opt( 'na_instagram' ) ); ?>" target="_blank" rel="noopener">@n_apyjamas</a></h2></div>
		<div class="mosaique">
			<?php foreach ( $mos as $m ) : ?>
				<a href="<?php echo esc_url( na_opt( 'na_instagram' ) ); ?>" target="_blank" rel="noopener"><img src="<?php echo na_img( 'produits/' . $m . '.webp' ); ?>" alt="" loading="lazy"></a>
			<?php endforeach; ?>
		</div>
	</div></section>
</main>
<?php get_footer();
