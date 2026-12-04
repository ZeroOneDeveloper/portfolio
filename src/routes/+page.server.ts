import { summaries } from '$lib/server/blog';

const DAY = 86_400_000;
/** A date as YYYY-MM-DD in Korean time, the zone the posts' publishedAt are written in. */
const kstDay = (time: number) => new Date(time + 9 * 3_600_000).toISOString().slice(0, 10);

// The first page lists the newest posts of the blog on one of its cards; held under the
// pointer, the card opens six of them with their covers. The Threads card shows how many
// posts went out each day of the last eight weeks: every post goes to the blog and to
// Threads, and the site is rebuilt after each one, so the count stays current.
export const load = () => {
	const posts = summaries.filter((post) => !post.draft && post.language === 'ko');
	const perDay = new Map<string, number>();
	for (const post of posts) {
		const day = post.publishedAt.slice(0, 10);
		perDay.set(day, (perDay.get(day) ?? 0) + 1);
	}
	const today = Date.now();
	const activity = Array.from({ length: 56 }, (_, i) => {
		const date = kstDay(today - (55 - i) * DAY);
		return { date, count: perDay.get(date) ?? 0 };
	});
	return {
		recent: posts.slice(0, 6).map(({ slug, title, description, publishedAt, cover }) => ({
			slug,
			title,
			description,
			publishedAt,
			cover: cover ? (cover.thumb ?? cover) : null
		})),
		activity,
		last30: activity.slice(-30).reduce((sum, day) => sum + day.count, 0)
	};
};
