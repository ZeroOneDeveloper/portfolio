// The posts' pictures and videos are served from a CDN, not from this deployment: CloudFront
// (dol80g1nntaxs.cloudfront.net, on the Free flat-rate plan) in front of the S3 bucket zerone-media,
// where each file sits at blog/<slug>/<file>. Moved there 2026-12-16: every deployment carried all
// 2.6 GB of them, which filled the Hobby plan's deployment storage (10 GB) and most of its Fast Data
// Transfer.
//
// The posts keep the site paths they were written with (/blog/<slug>/<file>), so a post's JSON, and
// the source hash its English edition is bound to, never change; only the address on the page does.
// Requests for the old addresses are redirected to the CDN (src/hooks.server.ts). The publishing
// scripts upload a post's files to the bucket before its commit goes out.
export const MEDIA_ORIGIN = 'https://dol80g1nntaxs.cloudfront.net';

/** A post's own file (/blog/<slug>/<file>) at its address on the CDN; any other address as it is. */
export const mediaUrl = (src: string): string => (isPostFile(src) ? MEDIA_ORIGIN + src : src);

/** /blog/<slug>/<file>.<ext>, the path a post's file was written with. */
export const isPostFile = (path: string): boolean =>
	/^\/blog\/[a-z0-9][a-z0-9-]*\/[^?#]*[^/?#]\.[a-z0-9]+$/i.test(path) && !path.includes('..');
