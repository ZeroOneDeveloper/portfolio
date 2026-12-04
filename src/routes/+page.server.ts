import { summaries } from '$lib/server/blog';

// The first page lists the newest posts of the blog on one of its cards.
export const load = () => ({
	recent: summaries
		.filter((post) => !post.draft && post.language === 'ko')
		.slice(0, 4)
		.map(({ slug, title, publishedAt }) => ({ slug, title, publishedAt }))
});
