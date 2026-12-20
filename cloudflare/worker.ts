// The Worker behind zero0ne.dev (www.zero0ne.dev 308s here by a Cloudflare Redirect Rule) on Cloudflare (wrangler.jsonc). Every page is prerendered into
// build/ and Cloudflare serves those files itself, without running this code (asset requests are
// free and unlimited). This only answers requests that match no file, so it stays this small.
import { isPostFile, MEDIA_ORIGIN } from '../src/lib/blog/media';

interface Env {
	ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
	fetch(request: Request, env: Env): Promise<Response> | Response {
		const { pathname } = new URL(request.url);
		// A post's picture or video at the address it had before the files moved to the CDN: links shared
		// earlier and previews other sites cached still reach it (the same rule as src/hooks.server.ts).
		if (isPostFile(pathname)) {
			return new Response(null, { status: 308, headers: { location: MEDIA_ORIGIN + pathname } });
		}
		// Anything else: the assets answer with the nearest 404.html and status 404 (not_found_handling).
		return env.ASSETS.fetch(request);
	}
};
