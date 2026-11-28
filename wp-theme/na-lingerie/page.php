<?php get_header(); ?>
<main>
	<?php while ( have_posts() ) : the_post(); ?>
		<?php na_tete( esc_html( get_the_title() ), '', 'Accueil / ' . get_the_title() ); ?>
		<section><div class="wrap na-contenu"><?php the_content(); ?></div></section>
	<?php endwhile; ?>
</main>
<?php get_footer();
