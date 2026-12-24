<script lang="ts">
	import BlogNotice from './BlogNotice.svelte';
	import BlogPdfReader from './BlogPdfReader.svelte';
	import type { articleData } from '$lib/server/blog-pages';
	import Icon from '$lib/components/Icon.svelte';

	import { blogPath, labels, type Language } from '$lib/blog/locale';
	import { blog, meta, profile, siteName } from '$lib/content';
	import { REDUCED_MOTION } from '$lib/media';
	import { absolute, displayDate, postImage, postJsonLd, postPath, scriptJson } from '$lib/seo';

	let { data }: { data: ReturnType<typeof articleData> } = $props();
	const language: Language = $derived(data.language ?? 'ko');
	const ui = $derived(labels[language]);
	const path = $derived(blogPath(language));

	const post = $derived(data.post);
	const url = $derived(absolute(postPath(post.slug, language)));
	const image = $derived(postImage(post));
	const structuredData = $derived(scriptJson(postJsonLd(post, language)));

	let body = $state<HTMLElement>();

	// The clips play on their own, but only while they are in view: a clip nobody scrolls to is
	// never downloaded (they are most of the blog's traffic). When motion is unwelcome, or the
	// browser won't start them by itself (iPhone Low Power Mode), they stay still, with controls.
	$effect(() => {
		// Read data.html so this runs again when the page moves on to another post.
		if (!body || !data.html) return;
		const videos = [...body.querySelectorAll('video')];
		if (matchMedia(REDUCED_MOTION).matches) {
			for (const video of videos) video.controls = true;
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				for (const { target, isIntersecting } of entries) {
					const video = target as HTMLVideoElement;
					if (!isIntersecting) video.pause();
					else if (!video.controls) {
						video.muted = true;
						video.play().catch((error: DOMException) => {
							// AbortError is our own pause() arriving first, not a refusal.
							if (error.name === 'NotAllowedError') video.controls = true;
						});
					}
				}
			},
			{ rootMargin: '100px 0px' }
		);
		for (const video of videos) observer.observe(video);
		return () => observer.disconnect();
	});

	// A YouTube video is its thumbnail, linking to YouTube, until it is clicked: then the
	// player takes its place and starts. A click that opens a new tab is left alone.
	function play(event: MouseEvent) {
		const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-youtube]');
		const id = link?.dataset.youtube;
		if (!link || !id || !/^[\w-]{11}$/.test(id)) return;
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return;
		}
		event.preventDefault();

		const player = document.createElement('iframe');
		player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
		player.title =
			link.getAttribute('aria-label')?.replace(/, (YouTube 동영상 재생|Play YouTube video)$/, '') ??
			'';
		player.allow =
			'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
		player.allowFullscreen = true;
		player.referrerPolicy = 'strict-origin-when-cross-origin';
		const frame = document.createElement('div');
		frame.className = 'embed-frame';
		frame.append(player);
		link.replaceWith(frame);
		player.focus();
	}

	// On the text, which holds the links (Enter on a focused link clicks it too).
	$effect(() => {
		const text = body;
		text?.addEventListener('click', play);
		return () => text?.removeEventListener('click', play);
	});
</script>

<svelte:head>
	<title>{post.title} · {language === 'en' ? profile.nameEn : profile.name}</title>
	<meta name="description" content={post.description} />
	<meta name="author" content={language === 'en' ? profile.nameEn : profile.name} />
	<link rel="canonical" href={url} />
	{#if data.noindex}<meta name="robots" content="noindex, nofollow" />{/if}
	{#if data.alternate}
		<link rel="alternate" hreflang="ko" href={absolute(data.alternate.ko)} />
		<link rel="alternate" hreflang="en" href={absolute(data.alternate.en)} />
	{/if}
	<meta property="og:type" content="article" />
	<meta property="og:locale" content={language === 'en' ? 'en_US' : 'ko_KR'} />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image.src} />
	<meta property="og:image:width" content={String(image.width)} />
	<meta property="og:image:height" content={String(image.height)} />
	{#if !post.cover}
		<meta property="og:image:alt" content={language === 'en' ? profile.nameEn : meta.image.alt} />
	{/if}
	<meta property="article:published_time" content={post.publishedAt} />
	<meta property="article:modified_time" content={post.updatedAt} />
	<meta property="article:author" content={profile.url} />
	{#each post.tags as tag (tag)}
		<meta property="article:tag" content={tag} />
	{/each}
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={post.title} />
	<meta name="twitter:description" content={post.description} />
	<meta name="twitter:image" content={image.src} />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html structuredData}
</svelte:head>

<!--
	A post, laid out as a section of the home page: a hairline across the page, the way back
	to the list in the label column, then the title, the date and his name, and the text in
	a reading column of its own. At the end, the posts before and after it.
-->

<article aria-labelledby="post-title" class="page mt-2 sm:mt-10 lg:mt-14">
	<div
		class="line-in relative grid border-line max-sm:before:hidden sm:border-t sm:pt-12 lg:grid-cols-12 lg:gap-x-6 lg:pt-20"
	>
		<p class="text-small font-medium lg:col-span-3 lg:pt-[0.6em]">
			<a
				href={path}
				class="group inline-flex min-h-11 items-center gap-1.5 text-muted hover:text-ink"
			>
				<Icon name="arrow-left" class="size-[0.95em]" />
				<span class="underline-target">{language === 'en' ? ui.blog : blog.label}</span>
			</a>
		</p>

		<header class="mt-2 sm:mt-10 lg:col-span-9 lg:mt-0">
			<h1 id="post-title" class="max-w-[22em] text-post font-extrabold">{post.title}</h1>
			<p class="mt-5 text-small text-muted sm:mt-6">
				<a href="/" rel="author" class="link font-semibold text-ink"
					>{language === 'en' ? profile.nameEn : profile.name}</a
				>
				<span aria-hidden="true">·</span>
				<time datetime={post.publishedAt} class="tabular-nums">{displayDate(post.publishedAt)}</time
				>
				<span aria-hidden="true">·</span>
				<span>{post.readingMinutes}{language === 'ko' ? '분 분량' : ' min read'}</span>
			</p>
			{#if data.reportPdfs.length}
				<a
					href="#report-pdf"
					class="link mt-3 inline-flex min-h-11 items-center text-small font-semibold text-ink"
				>
					{language === 'en' ? 'View the original PDF ↓' : 'PDF 원본 보기 ↓'}
				</a>
			{/if}
			<BlogNotice
				unavailable={language === 'ko' && !data.sibling}
				noindex={data.noindex}
				previewSibling={data.previewSibling}
			/>
		</header>

		<div
			bind:this={body}
			class="article mt-10 max-w-article sm:mt-14 lg:col-span-8 lg:col-start-4 xl:col-span-7 xl:col-start-4"
		>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html data.html}
			{#if data.reportPdfs.length}
				{#key url}
					<BlogPdfReader reports={data.reportPdfs} {language} />
				{/key}
			{/if}
		</div>
	</div>

	{#if data.newer || data.older}
		<nav
			aria-label={ui.others}
			class="mt-20 grid border-t border-line pt-8 sm:mt-28 sm:pt-10 lg:grid-cols-12 lg:gap-x-6"
		>
			<ul class="grid gap-y-8 sm:grid-cols-2 sm:gap-x-8 lg:col-span-9 lg:col-start-4">
				{#if data.older}
					<li class="group relative">
						<p class="flex items-center gap-1.5 text-meta text-muted">
							<Icon name="arrow-left" class="size-3.5" />{ui.older}
						</p>
						<a
							href={postPath(data.older.slug, language)}
							class="link underline-target mt-2 block text-title font-semibold after:absolute after:inset-0"
						>
							{data.older.title}
						</a>
					</li>
				{/if}
				{#if data.newer}
					<li class="group relative sm:col-start-2 sm:text-right">
						<p class="flex items-center gap-1.5 text-meta text-muted sm:justify-end">
							{ui.newer}<Icon name="arrow-right" class="size-3.5" />
						</p>
						<a
							href={postPath(data.newer.slug, language)}
							class="link underline-target mt-2 block text-title font-semibold after:absolute after:inset-0"
						>
							{data.newer.title}
						</a>
					</li>
				{/if}
			</ul>
		</nav>
	{/if}
</article>
