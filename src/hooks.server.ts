import { redirect, type Handle } from '@sveltejs/kit';
import { languageForPath } from '$lib/blog/locale';
import { isPostFile, MEDIA_ORIGIN } from '$lib/blog/media';
export const handle: Handle = ({ event, resolve }) => {
	// A post's picture or video at the address it had before the files moved to the CDN
	// ($lib/blog/media): links shared earlier and previews other sites cached still reach it.
	if (isPostFile(event.url.pathname)) redirect(308, MEDIA_ORIGIN + event.url.pathname);
	return resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace('%blog.lang%', languageForPath(event.url.pathname))
	});
};
