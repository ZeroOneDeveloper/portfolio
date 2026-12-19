import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { previewEnabled } from './src/lib/blog/translation-policy';

export default defineConfig({
	plugins: [sveltekit()],
	define: {
		__BLOG_DRAFT_PREVIEW__: JSON.stringify(
			previewEnabled(process.env.VERCEL_ENV, process.env.BLOG_TRANSLATION_PREVIEW)
		),
		// Vercel Web Analytics only works on a Vercel deployment (its script and endpoint live under
		// /_vercel/insights/ there). A Cloudflare build leaves it out instead of requesting a missing file.
		__VERCEL_ANALYTICS__: JSON.stringify(Boolean(process.env.VERCEL))
	}
});
