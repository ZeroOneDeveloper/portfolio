<script lang="ts">
	import Bento from '$lib/components/bento/Bento.svelte';

	import { meta, profile } from '$lib/content';
	import { absolute, jsonLd } from '$lib/seo';

	let { data } = $props();

	// Inside a script element, "<" is escaped so no string can ever close it early.
	const structuredData = JSON.stringify(jsonLd).replaceAll('<', '\\u003c');
</script>

<svelte:head>
	<title>{meta.title}</title>
	<meta name="description" content={meta.description} />
	<meta name="author" content={profile.name} />
	<link rel="canonical" href={profile.url} />
	<meta property="og:type" content="profile" />
	<meta property="og:locale" content="ko_KR" />
	<meta property="og:site_name" content={profile.handle} />
	<meta property="og:title" content={meta.title} />
	<meta property="og:description" content={meta.description} />
	<meta property="og:url" content={profile.url} />
	<meta property="og:image" content={absolute(meta.image.src)} />
	<meta property="og:image:width" content={String(meta.image.width)} />
	<meta property="og:image:height" content={String(meta.image.height)} />
	<meta property="og:image:alt" content={meta.image.alt} />
	<meta property="profile:first_name" content={profile.givenName} />
	<meta property="profile:last_name" content={profile.familyName} />
	<meta property="profile:username" content={profile.handle} />
	<meta name="twitter:card" content="summary_large_image" />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html '<script type="application/ld+json">' + structuredData + '</' + 'script>'}
	<!-- The first page sits on a pale grey, so its white cards stand out. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html '<style>body{background:#f2f2f4}</style>'}
</svelte:head>

<!-- Cards: who he is, AXIT, his newest posts, Threads and papers; then 작업, 경력과 기사 -->
<Bento recent={data.recent} />
