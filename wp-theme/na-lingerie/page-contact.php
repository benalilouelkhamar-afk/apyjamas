<?php
/* Template Name: N&A — Contact */
get_header(); ?>
<main>
	<?php na_tete( 'On vous <em>répond</em>', 'تواصلي معنا', 'Accueil / Contact' ); ?>
	<section><div class="wrap contact">
		<div class="contact__carte">
			<h2>N&amp;A Store</h2>
			<dl>
				<div><dt>WhatsApp</dt><dd><a href="<?php echo esc_url( na_wa( 'Salam N&A 👋' ) ); ?>" target="_blank" rel="noopener"><?php echo esc_html( na_opt( 'na_wa_affiche' ) ); ?></a></dd></div>
				<div><dt>Instagram</dt><dd><a href="<?php echo esc_url( na_opt( 'na_instagram' ) ); ?>" target="_blank" rel="noopener">@n_apyjamas</a></dd></div>
				<div><dt>Livraison</dt><dd>Partout au Maroc, paiement à la livraison</dd></div>
				<div><dt>Showroom</dt><dd>Localisation envoyée sur WhatsApp</dd></div>
			</dl>
		</div>
		<form class="form" id="form-contact" data-wa="<?php echo esc_attr( preg_replace( '/\D/', '', na_opt( 'na_whatsapp' ) ) ); ?>">
			<h2 style="font-family:var(--serif);font-weight:400;font-size:2.2rem">Écrivez-nous</h2>
			<label>Prénom<input name="nom" required></label>
			<label>Ville<input name="ville" required></label>
			<label>Message<textarea name="message" rows="5" required placeholder="Taille, modèle, question…"></textarea></label>
			<button class="btn btn--wa" style="justify-content:center">Envoyer sur WhatsApp</button>
		</form>
	</div></section>
	<section id="faq" style="background:var(--creme)"><div class="wrap faq">
		<div class="titre"><h2>Questions <em>fréquentes</em></h2></div>
		<div class="accordeon">
			<details open><summary>Comment commander ?</summary><p>Ajoutez vos pièces au panier puis validez la commande, ou envoyez-la directement sur WhatsApp depuis le panier.</p></details>
			<details><summary>Quels sont les délais de livraison ?</summary><p>24 à 72 h selon votre ville. Les badlas « Professional » faites main ont un délai annoncé avant la commande.</p></details>
			<details><summary>Comment je paie ?</summary><p>En espèces, à la livraison. Vous ne payez rien avant d'avoir reçu votre colis.</p></details>
			<details><summary>Le colis est-il discret ?</summary><p>Oui, toujours. Emballage neutre, aucune mention du contenu à l'extérieur.</p></details>
			<details><summary>Puis-je échanger ?</summary><p>Pour des raisons d'hygiène, il n'y a pas d'échange sur la lingerie et les nuisettes. C'est pour ça qu'on vérifie la taille avec vous avant l'envoi.</p></details>
			<details><summary>Je ne connais pas ma taille…</summary><p>Envoyez-nous votre taille habituelle, votre poids et votre taille de soutien-gorge : on vous conseille le bon modèle.</p></details>
		</div>
	</div></section>
	<div class="gros" id="gros"><div class="wrap">
		<h2>Vente en gros</h2><span class="ar">لطلب الجملة</span>
		<p>Boutiques et revendeuses : tarifs dégressifs sur les nuisettes, la lingerie et les badlas. Contactez-nous avec la liste des modèles qui vous intéressent.</p>
		<a class="btn btn--or" href="<?php echo esc_url( na_wa( 'Salam N&A, je voudrais les tarifs de gros (الجملة).' ) ); ?>" target="_blank" rel="noopener">Demander les tarifs de gros</a>
	</div></div>
</main>
<?php get_footer();
