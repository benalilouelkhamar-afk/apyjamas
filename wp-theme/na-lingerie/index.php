<?php get_header(); ?>
<main>
	<?php na_tete( is_home() ? 'Le <em>journal</em>' : wp_kses_post( get_the_archive_title() ) ); ?>
	<section><div class="wrap" style="max-width:820px">
		<?php if ( have_posts() ) : while ( have_posts() ) : the_post(); ?>
			<article style="margin-bottom:3rem">
				<h2 style="font-family:var(--serif);font-weight:400;font-size:2rem"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
				<div><?php the_excerpt(); ?></div>
			</article>
		<?php endwhile; the_posts_pagination(); else : ?>
			<p>Aucun contenu pour le moment.</p>
		<?php endif; ?>
	</div></section>
</main>
<?php get_footer();
