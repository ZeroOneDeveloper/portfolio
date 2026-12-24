// The posts of the blog, read from src/lib/blog/posts/ at build time. Every page of the blog
// is prerendered, so none of this ever reaches the browser except as the pages themselves.
import { createHash } from 'node:crypto';
import {
	eligibleTranslation,
	translationDisplayCover,
	englishReadingMinutes,
	type Translation
} from '$lib/blog/translation-policy';
import type { Picture, Post, PostSummary } from '$lib/blog/types';
import { isPostFile, mediaUrl } from '$lib/blog/media';
import legacyMedia from '$lib/blog/legacy-media-sha256.json';

const files = import.meta.glob<Post>('/src/lib/blog/posts/*.json', {
	eager: true,
	import: 'default'
});

/** Every post, newest first. */
export const posts: Post[] = Object.values(files).sort((a, b) =>
	a.publishedAt < b.publishedAt ? 1 : -1
);

// Small copies of the covers, made by the deploy (zerone-dash scripts/blog-thumbs.mjs) right before the
// build. The file is not in the repository: without it (a local build) the lists show the covers themselves.
const smallCovers: Record<string, Picture> =
	Object.values(
		import.meta.glob<Record<string, Picture>>('/src/lib/blog/thumbs.generated.json', {
			eager: true,
			import: 'default'
		})
	)[0] ?? {};
const listPicture = (picture: Picture): Picture => {
	const small = smallCovers[picture.src] ?? picture;
	return { ...small, src: mediaUrl(small.src) };
};

/** What a page shows of a post: its text aside, and nothing of where it came from. */
export const summarize = (post: Post): PostSummary => ({
	slug: post.slug,
	title: post.title,
	description: post.description,
	publishedAt: post.publishedAt,
	updatedAt: post.updatedAt,
	readingMinutes: post.readingMinutes,
	tags: post.tags,
	cover: post.cover && {
		...post.cover,
		src: mediaUrl(post.cover.src),
		thumb: post.cover.thumb && listPicture(post.cover.thumb)
	},
	language: post.language ?? 'ko',
	draft: post.draft ?? false
});

export const summaries: PostSummary[] = posts.map(summarize);

export const findPost = (slug: string): Post | undefined =>
	posts.find((post) => post.slug === slug);

const rawSources = import.meta.glob<string>('/src/lib/blog/posts/*.json', {
	eager: true,
	query: '?raw',
	import: 'default'
});
const translations = import.meta.glob<Translation>('/src/lib/blog/translations/en/*.json', {
	eager: true,
	import: 'default'
});
// Vite embeds only this boolean, never the build environment or its secrets.
declare const __BLOG_DRAFT_PREVIEW__: boolean;
export const draftPreview = __BLOG_DRAFT_PREVIEW__;
// A post's files are on the CDN ($lib/blog/media), not in this build, so they are checked by name: the
// importers name each file by its own hash (the first 24 hex digits of its SHA-256, then -en for an English
// copy), and the older files named otherwise were hashed when they moved (legacy-media-sha256.json).
// The publishing scripts fetch every new file back from the CDN and compare the whole hash.
const legacyHashes: Record<string, string> = legacyMedia;
function fileMatches(url: string, sha256: string) {
	const named = /^([0-9a-f]{24})(?:-en)?\./.exec(url.slice(url.lastIndexOf('/') + 1));
	return named ? sha256.startsWith(named[1]) : legacyHashes[url] === sha256;
}
function localizedAssetsVerified(translation: Translation) {
	if (!translation.localizedMedia) return false;
	try {
		const videos = translation.localizedMedia.videos ?? [];
		return [
			...translation.localizedMedia.images,
			...videos,
			...videos.flatMap((video) => (video.poster ? [video.poster] : []))
		].every((entry) =>
			(
				[
					['source', 'sourceSha256'],
					['translated', 'translatedSha256']
				] as const
			).every(([path, hash]) => {
				const url = entry[path];
				if (!url.startsWith(`/blog/${translation.slug}/`) || !isPostFile(url)) return false;
				return fileMatches(url, entry[hash]);
			})
		);
	} catch {
		return false;
	}
}
export const englishPosts = (preview = false): Post[] =>
	Object.values(translations)
		.filter((translation) => {
			const source = findPost(translation.translationOf);
			const raw = rawSources[`/src/lib/blog/posts/${translation.translationOf}.json`] ?? '';
			return eligibleTranslation(
				translation,
				source,
				createHash('sha256').update(raw).digest('hex'),
				preview,
				localizedAssetsVerified(translation)
			);
		})
		.map((translation) => ({
			...translation,
			cover: translationDisplayCover(
				translation,
				findPost(translation.translationOf),
				createHash('sha256')
					.update(rawSources[`/src/lib/blog/posts/${translation.translationOf}.json`] ?? '')
					.digest('hex'),
				localizedAssetsVerified(translation)
			),
			draft: translation.review.status !== 'approved',
			readingMinutes: englishReadingMinutes(translation)
		}))
		.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
export const publicEnglishPosts = englishPosts();
export const visibleEnglishPosts = englishPosts(draftPreview);
