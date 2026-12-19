import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

// The site moves from Vercel to Cloudflare Workers (2026-12-19, wrangler.jsonc). Every page is
// prerendered, so the Cloudflare build is plain files in build/ (adapter-static) with a small Worker
// beside them (cloudflare/worker.ts). Until the domain points at Cloudflare, Vercel keeps building
// master with its own adapter (Vercel sets VERCEL=1 while it builds). Both adapters are pinned
// dependencies, so builds never install packages on the fly.
async function adapter() {
	if (process.env.VERCEL) return (await import('@sveltejs/adapter-vercel')).default();
	const { default: adapterStatic } = await import('@sveltejs/adapter-static');
	// Not strict: /en/blog/[slug] is prerender 'auto' on purpose. Its approved articles are all
	// prerendered; any other slug there only ever answered 404, which the 404 page now does.
	return adapterStatic({ pages: 'build', assets: 'build', strict: false });
}

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),

	kit: {
		adapter: await adapter(),
		// Root-relative /_app/... addresses, not ../_app/...: the 404 page is one file served at any depth
		// (/blog/x/y gets the same 404.html as /x), where a relative address would point nowhere.
		paths: { relative: false }
	}
};

export default config;
