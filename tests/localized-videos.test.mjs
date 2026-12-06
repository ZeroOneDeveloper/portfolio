// English editions may show videos with English subtitles in place of the Korean-subtitled ones
// (ZerOne 2026-12-06: "영어긴 해도 영문 자막으로 표시해주는 게 좋지 않을까"). Only the video file may change.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import {
	eligibleTranslation,
	translationDisplayCover
} from '../src/lib/blog/translation-policy.ts';
const root = new URL('..', import.meta.url).pathname;
const slug = '2026-12-05-ai-business-bench';
const raw = readFileSync(`${root}/src/lib/blog/posts/${slug}.json`);
const source = JSON.parse(raw);
const base = JSON.parse(readFileSync(`${root}/src/lib/blog/translations/en/${slug}.json`));
const hash = createHash('sha256').update(raw).digest('hex');
const sourceVideos = source.blocks.filter((b) => b.type === 'video');
assert.ok(sourceVideos.length >= 2, 'test post needs at least two videos');

// The live edition already swaps its videos; the test starts from the source's videos and builds its own list.
const t = structuredClone(base);
t.blocks
	.filter((b) => b.type === 'video')
	.forEach((b, i) =>
		Object.assign(b, { src: sourceVideos[i].src, poster: sourceVideos[i].poster })
	);
if (t.localizedMedia) delete t.localizedMedia.videos;
t.localizedMedia ??= {
	review: { status: 'approved', approvedBy: 'ZerOne', approvedAt: '2026-12-06T00:00:00Z' },
	images: source.blocks
		.filter((b) => b.type === 'image')
		.map((b) => ({
			source: b.src,
			translated: b.src,
			sourceSha256: 'a'.repeat(64),
			translatedSha256: 'a'.repeat(64)
		}))
};
t.localizedMedia.videos = sourceVideos.map((v, i) => ({
	source: v.src,
	translated: i === 0 ? v.src.replace(/\.mp4$/, '-en.mp4') : v.src,
	sourceSha256: 'b'.repeat(64),
	translatedSha256: (i === 0 ? 'c' : 'b').repeat(64)
}));
t.blocks.filter((b) => b.type === 'video')[0].src = t.localizedMedia.videos[0].translated;

assert.equal(eligibleTranslation(t, source, hash, false, true), true, 'English video accepted');
assert.equal(
	eligibleTranslation(t, source, hash, false, false),
	false,
	'unverified files rejected'
);
for (const [why, alter] of [
	['order', (x) => x.localizedMedia.videos.reverse()],
	[
		'unlisted swap',
		(x) => (x.blocks.filter((b) => b.type === 'video')[1].src = '/blog/x/other.mp4')
	],
	['poster change', (x) => (x.blocks.find((b) => b.type === 'video').poster = '/blog/x/p.jpg')],
	['size change', (x) => (x.blocks.find((b) => b.type === 'video').width = 640)],
	['missing entry', (x) => x.localizedMedia.videos.pop()],
	['bad hash', (x) => (x.localizedMedia.videos[0].translatedSha256 = 'nope')],
	['wrong source', (x) => (x.localizedMedia.videos[0].source = '/blog/x/a.mp4')]
]) {
	const bad = structuredClone(t);
	alter(bad);
	assert.equal(eligibleTranslation(bad, source, hash, false, true), false, why);
}
// An English poster may come with the video when listed with it, and an English cover follows it.
const withPoster = structuredClone(t);
const v0 = withPoster.blocks.filter((b) => b.type === 'video')[0];
withPoster.localizedMedia.videos[0].poster = {
	source: sourceVideos[0].poster,
	translated: sourceVideos[0].poster.replace(/\.jpg$/, '-en.jpg'),
	sourceSha256: 'd'.repeat(64),
	translatedSha256: 'e'.repeat(64)
};
v0.poster = withPoster.localizedMedia.videos[0].poster.translated;
assert.equal(eligibleTranslation(withPoster, source, hash, false, true), true, 'English poster');
const wrongPoster = structuredClone(withPoster);
wrongPoster.blocks.filter((b) => b.type === 'video')[0].poster = '/blog/x/other.jpg';
assert.equal(eligibleTranslation(wrongPoster, source, hash, false, true), false, 'unlisted poster');
withPoster.cover = {
	...source.cover,
	src: sourceVideos[0].poster,
	thumb: { ...source.cover.thumb }
};
const coverSource = { ...source, cover: withPoster.cover };
withPoster.useLocalizedCover = true;
const coverRaw = JSON.stringify(coverSource);
const coverHash = createHash('sha256').update(coverRaw).digest('hex');
withPoster.sourceSha256 = coverHash;
assert.equal(
	translationDisplayCover(withPoster, coverSource, coverHash, true).src,
	v0.poster,
	'cover follows the English poster'
);
// A translation without videos in localizedMedia keeps the old rule: videos identical to the source.
const plain = structuredClone(t);
delete plain.localizedMedia.videos;
assert.equal(
	eligibleTranslation(plain, source, hash, false, true),
	false,
	'swap without a videos list'
);
plain.blocks.filter((b) => b.type === 'video')[0].src = sourceVideos[0].src;
assert.equal(eligibleTranslation(plain, source, hash, false, true), true, 'no swap, no list');
console.log(
	'Localized videos: accepted when listed and verified; order, poster, size, hash and unlisted swaps rejected'
);
