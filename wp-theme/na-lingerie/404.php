<?php get_header(); ?>
<main>
	<section class="heros" style="padding:0"><div class="wrap" style="grid-template-columns:1fr;text-align:center;min-height:70vh">
		<div><span class="surtitre">Erreur 404</span><h1>Cette page <em>a filé.</em></h1><span class="ar" style="text-align:center">الصفحة غير موجودة</span>
		<div class="actions" style="justify-content:center"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="btn btn--or">Retour à l'accueil</a></div></div>
	</div></section>
</main>
<?php get_footer();
