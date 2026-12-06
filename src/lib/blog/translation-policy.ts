import type { Post } from './types';

/** One media file of the source and the file the English edition shows in its place (the same file when unchanged). */
export interface LocalizedMediaEntry {
	source: string;
	translated: string;
	sourceSha256: string;
	translatedSha256: string;
}

export interface Translation extends Post {
	useLocalizedCover?: boolean;
	localizedMedia?: {
		review: { status: string; approvedBy?: string; approvedAt?: string };
		images: LocalizedMediaEntry[];
		/** Videos with English subtitles in place of Korean ones, and optionally their posters; size stays the source's. */
		videos?: (LocalizedMediaEntry & { poster?: LocalizedMediaEntry })[];
	};
	translationPublishedAt?: string;
	language: 'en';
	translationOf: string;
	sourceSha256: string;
	sourceUpdatedAt: string;
	review: { status: 'draft' | 'approved'; approvedBy?: string; approvedAt?: string };
	provenance: { writer: string; artifact: string };
}

// Production wins over the explicit local switch. This is a build-time decision.
export function previewEnabled(environment: string | undefined, localFlag: string | undefined) {
	return environment === 'preview' || (!environment && localFlag === '1');
}

// Keep all non-text media fields, order, block kinds and links bound to the source.
function stableLink(href: string) {
	try {
		const url = new URL(href);
		if (url.hostname === 'www.facebook.com') {
			for (const key of [...url.searchParams.keys()])
				if (key === '__tn__' || key.startsWith('__cft__')) url.searchParams.delete(key);
		}
		return url.href;
	} catch {
		return href;
	}
}
function structure(post: Post) {
	return {
		cover: post.cover,
		blocks: post.blocks.map((block) => {
			const copy = JSON.parse(JSON.stringify(block));
			const scrub = (value: unknown): unknown => {
				if (Array.isArray(value)) return value.map(scrub);
				if (value && typeof value === 'object')
					return Object.fromEntries(
						Object.entries(value)
							.filter(([key]) => !['text', 'alt', 'title', 'description', 'site'].includes(key))
							.map(([key, value]) => [
								key,
								key === 'href' && typeof value === 'string' ? stableLink(value) : scrub(value)
							])
					);
				return value;
			};
			return scrub(copy);
		})
	};
}

export function eligibleTranslation(
	translation: Translation,
	source: Post | undefined,
	hash: string,
	preview = false,
	localizedAssetsVerified = false
) {
	if (
		!source ||
		translation.language !== 'en' ||
		translation.slug !== source.slug ||
		translation.translationOf !== source.slug ||
		translation.sourceSha256 !== hash ||
		translation.sourceUpdatedAt !== source.updatedAt ||
		translation.publishedAt !== source.publishedAt
	)
		return false;
	const comparable = structuredClone(translation);
	if (translation.localizedMedia) {
		const mapping = translation.localizedMedia;
		if (
			!localizedAssetsVerified ||
			mapping.review.status !== 'approved' ||
			!mapping.review.approvedBy ||
			!mapping.review.approvedAt
		)
			return false;
		// Each listed file must sit where the source has that kind of block, in order; after putting the
		// source paths back, the structure check below compares everything else as usual.
		const hashed = (e: LocalizedMediaEntry) =>
			/^\w{64}$/.test(e.sourceSha256) && /^\w{64}$/.test(e.translatedSha256);
		const restore = (
			kind: 'image' | 'video',
			entries: (LocalizedMediaEntry & { poster?: LocalizedMediaEntry })[]
		) => {
			const sourceBlocks = source.blocks.filter((b) => b.type === kind);
			const blocks = comparable.blocks.filter((b) => b.type === kind);
			if (blocks.length !== entries.length || blocks.length !== sourceBlocks.length) return false;
			for (let i = 0; i < blocks.length; i++) {
				const entry = entries[i];
				const block = blocks[i];
				const sourceBlock = sourceBlocks[i];
				if (
					(block.type !== 'image' && block.type !== 'video') ||
					(sourceBlock.type !== 'image' && sourceBlock.type !== 'video') ||
					entry.source !== sourceBlock.src ||
					entry.translated !== block.src ||
					!hashed(entry)
				)
					return false;
				block.src = entry.source;
				if (entry.poster) {
					if (
						block.type !== 'video' ||
						sourceBlock.type !== 'video' ||
						entry.poster.source !== sourceBlock.poster ||
						entry.poster.translated !== block.poster ||
						!hashed(entry.poster)
					)
						return false;
					block.poster = entry.poster.source;
				}
			}
			return true;
		};
		if (!restore('image', mapping.images)) return false;
		if (mapping.videos && !restore('video', mapping.videos)) return false;
	}
	if (JSON.stringify(structure(comparable)) !== JSON.stringify(structure(source))) return false;
	if (!translation.provenance?.writer || !translation.provenance?.artifact) return false;
	return (
		(translation.review?.status === 'approved' &&
			!!translation.review.approvedBy &&
			!!translation.review.approvedAt) ||
		(preview && translation.review?.status === 'draft')
	);
}

export function englishReadingMinutes(post: Post) {
	const text: string[] = [];
	const visit = (value: unknown): void => {
		if (Array.isArray(value)) value.forEach(visit);
		else if (value && typeof value === 'object')
			for (const [key, entry] of Object.entries(value)) {
				if (key === 'text' && typeof entry === 'string') text.push(entry);
				else if (typeof entry === 'object') visit(entry);
			}
	};
	visit(post.blocks);
	return Math.max(1, Math.ceil((text.join(' ').match(/\b[\w’'-]+\b/g) ?? []).length / 200));
}

// Derive presentation only; stored cover remains bound to the source for provenance.
export function translationDisplayCover(
	translation: Translation,
	source: Post | undefined,
	hash: string,
	localizedAssetsVerified = false
): Post['cover'] {
	if (
		!translation.useLocalizedCover ||
		!eligibleTranslation(translation, source, hash, false, localizedAssetsVerified)
	)
		return translation.cover;
	const entry = translation.localizedMedia?.images.find(
		({ source }) => source === translation.cover?.src
	);
	const image = translation.blocks.find(
		(block) => block.type === 'image' && block.src === entry?.translated
	);
	if (entry && image && image.type === 'image') {
		const picture = { src: image.src, width: image.width, height: image.height };
		return { ...picture, thumb: { ...picture } };
	}
	// A cover taken from a video's poster follows that poster's English version (same pixel size).
	const poster = translation.localizedMedia?.videos?.find(
		(v) => v.poster && v.poster.source === translation.cover?.src
	)?.poster;
	const video = translation.blocks.find(
		(block) => block.type === 'video' && block.poster === poster?.translated
	);
	if (!poster || !video || !translation.cover) return translation.cover;
	const picture = {
		src: poster.translated,
		width: translation.cover.width,
		height: translation.cover.height
	};
	return { ...picture, thumb: { ...picture } };
}
