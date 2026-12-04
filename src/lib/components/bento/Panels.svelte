<script lang="ts">
	// What each card of the first page opens into when held under the pointer (./grow.ts):
	// one [data-xp] panel per card, kept off screen until its card opens it. Iframes (Threads,
	// ODS) load only once their panel has been opened.
	import { onMount } from 'svelte';
	import { icons } from './brand-icons';
	import {
		articles,
		axit,
		blog,
		cardLinks,
		career,
		focusAreas,
		namedArticles,
		paperLinkLabel,
		papers,
		portrait,
		profile,
		profileLinks,
		projectById,
		selfNames,
		threads
	} from '$lib/content';

	interface Recent {
		slug: string;
		title: string;
		description: string;
		publishedAt: string;
		cover: { src: string; width: number; height: number } | null;
	}
	let { recent, opened }: { recent: Recent[]; opened: Record<string, boolean> } = $props();

	const code01 = projectById('code01');
	const neulbom = projectById('neulbom');
	const zerocut = projectById('zerocut');
	const ods = projectById('ods');
	const early = ['uniquecode', 'uniquebots', 'freeai'].map(projectById);
	const careerRows = career.filter(
		(entry) =>
			!entry.title.includes(profile.school.name) && !entry.title.includes(profile.highSchool.name)
	);
	// Details that name a school stay off the line too.
	const schoolFree = (detail: string) =>
		![profile.school.name, profile.highSchool.name].some((name) => detail.includes(name));
	const scholar = profileLinks.filter((link) => ['ORCID', 'DBpia'].includes(link.label));
	const appStore = axit.stores.find((store) => store.label === 'App Store');
	const googlePlay = axit.stores.find((store) => store.label === 'Google Play');
	const shots = [1, 2, 3, 4, 5].map((n) => `/xp/axit-ipad-${n}.webp`);
	const dotDate = (iso: string) => iso.slice(0, 10).replaceAll('-', '.');
	const embedOf = (url: string) => url.replace(/\/$/, '') + '/embed';
	const out = { target: '_blank', rel: 'noopener' } as const;

	let feed: HTMLElement;
	let odsReady = $state(false);
	onMount(() => {
		// Threads' embed pages post their height; each frame takes the one it sent.
		const onMessage = (event: MessageEvent) => {
			if (!/^https:\/\/www\.threads\.(com|net)$/.test(event.origin)) return;
			const height = Number(event.data);
			if (!Number.isFinite(height) || height <= 0) return;
			for (const frame of feed?.querySelectorAll('iframe') ?? [])
				if (frame.contentWindow === event.source) frame.style.height = `${height}px`;
		};
		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	});
</script>

{#snippet frame(address: string, src: string, alt: string, width: number, height: number)}
	<div class="frame">
		<div class="bar"><i></i><i></i><i></i><span>{address}</span></div>
		<div class="view">
			<img {src} {alt} {width} {height} loading="lazy" />
		</div>
	</div>
{/snippet}

{#snippet authors(names: string[])}
	{#each names as name, i (name)}{#if i > 0}{', '}{/if}{#if (selfNames as string[]).includes(name)}<b
				>{name}</b
			>{:else}{name}{/if}{/each}
{/snippet}

<!-- 최근 글: six posts with their covers -->
<div class="xp" data-xp="posts" data-w="1080" data-h="800" style="--w:1080px" aria-hidden="true">
	<div class="xp-in">
		<header class="xp-head">
			<p class="k">최근 글</p>
			<a class="pill" href={blog.path}>블로그 전체 보기 →</a>
		</header>
		<div class="xp-body">
			<ul class="covers">
				{#each recent as post (post.slug)}
					<li>
						<a href="{blog.path}/{post.slug}">
							{#if post.cover}<img
									src={post.cover.src}
									width={post.cover.width}
									height={post.cover.height}
									alt=""
									loading="lazy"
								/>{:else}<span class="blank"></span>{/if}
							<span class="d">{dotDate(post.publishedAt)}</span>
							<b>{post.title}</b>
							<em>{post.description}</em>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>

<!-- AXIT: its site and its app screens -->
<div
	class="xp violet"
	data-xp="axit"
	data-w="1120"
	data-h="840"
	style="--w:1120px"
	aria-hidden="true"
>
	<div class="xp-in">
		<header class="xp-head">
			<img class="appicon" src={axit.icon.src} width="44" height="44" alt={axit.icon.alt} />
			<div>
				<b class="name">{axit.name}</b>
				<p class="sub">{axit.tagline}. 개발을 총괄합니다.</p>
			</div>
			<ul class="pills">
				<li><a class="pill go" href={axit.website.href} {...out}>{axit.website.label} ↗</a></li>
				{#if appStore}<li>
						<a class="pill" href={appStore.href} {...out}
							><svg class="si" viewBox="0 0 24 24" aria-hidden="true"
								><path fill="currentColor" d={icons.apple} /></svg
							>App Store ↗</a
						>
					</li>{/if}
				{#if googlePlay}<li>
						<a class="pill" href={googlePlay.href} {...out}
							><svg class="si" viewBox="0 0 24 24" aria-hidden="true"
								><path fill="currentColor" d={icons.googlePlay} /></svg
							>Google Play ↗</a
						>
					</li>{/if}
			</ul>
		</header>
		<div class="xp-body">
			{@render frame(
				'axit.team',
				'/xp/axit-site.webp',
				'axit.team 첫 화면: 사람과 AI가 한 팀으로 일하는 첫 번째 업무 공간, 마침내 모두가 한 공간에',
				1000,
				625
			)}
			<p class="k gap">앱 화면 (App Store)</p>
			<ul class="strip">
				{#each shots as src, i (src)}
					<li>
						<img
							{src}
							width="600"
							height="800"
							alt="AXIT 앱스토어 스크린샷 {i + 1}"
							loading="lazy"
						/>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>

<!-- Threads: his newest posts, as Threads shows them -->
<div
	class="xp dark"
	data-xp="threads"
	data-w="620"
	data-h="980"
	style="--w:620px"
	aria-hidden="true"
>
	<div class="xp-in">
		<header class="xp-head">
			<svg class="tl" viewBox="0 0 24 24" aria-hidden="true"
				><path fill="currentColor" d={icons.threads} /></svg
			>
			<b class="name">{threads.handle}</b>
			<a class="pill" href={threads.href} {...out}>Threads에서 보기 ↗</a>
		</header>
		<div class="xp-body feed" bind:this={feed}>
			{#if opened.threads}
				{#each threads.recent as url (url)}
					<iframe src={embedOf(url)} title="Threads 글" loading="lazy" scrolling="no"></iframe>
				{/each}
			{/if}
		</div>
	</div>
</div>

<!-- 연구: every paper, with its authors and what it found -->
<div class="xp" data-xp="research" data-w="880" data-h="820" style="--w:880px" aria-hidden="true">
	<div class="xp-in">
		<header class="xp-head"><p class="k">연구</p></header>
		<div class="xp-body">
			<ol class="papers">
				{#each papers as paper (paper.href)}
					<li>
						<p class="meta">
							<span class="tag">{paper.kind}</span>{paper.venue} · {paper.date}
						</p>
						<h4>{paper.title}</h4>
						{#if paper.titleEn}<p class="en">{paper.titleEn}</p>{/if}
						<p class="authors">{@render authors(paper.authors)}</p>
						<p class="sum">{paper.summary}</p>
						<a class="pill" href={paper.href} {...out}>{paperLinkLabel(paper.href)} ↗</a>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</div>

<!-- A project: what it is beside its repository -->
{#snippet project(
	id: string,
	p: typeof code01,
	address: string,
	src: string,
	height: number,
	lead?: import('svelte').Snippet
)}
	<div class="xp" data-xp={id} data-w="1120" data-h="840" style="--w:1120px" aria-hidden="true">
		<div class="xp-in">
			<header class="xp-head">
				<div>
					<p class="k">{p.year} · {p.role}</p>
					<b class="name">{p.name}</b>
				</div>
				<ul class="pills">
					{#each p.links as link (link.href)}<li>
							<a class="pill" href={link.href} {...out}>{link.label} ↗</a>
						</li>{/each}
				</ul>
			</header>
			<div class="xp-body split">
				<div class="about">
					{@render lead?.()}
					<p class="sum">{p.summary}</p>
					<p class="stack">{p.stack}</p>
				</div>
				{@render frame(address, src, `${p.name} 저장소 화면`, 1000, height)}
			</div>
		</div>
	</div>
{/snippet}

{#snippet codeLead()}
	{#if code01.media?.kind === 'flow'}
		<ol class="flow" aria-label={code01.media.caption}>
			{#each code01.media.steps as step, i (step)}
				{#if i > 0}<li class="arrow" aria-hidden="true">↓</li>{/if}
				<li>{step}</li>
			{/each}
		</ol>
	{/if}
{/snippet}
{#snippet neulbomLead()}
	{#if neulbom.media?.kind === 'logo'}<img
			class="logo"
			src={neulbom.media.image.src}
			width="120"
			height="120"
			alt={neulbom.media.image.alt}
			loading="lazy"
		/>{/if}
{/snippet}
{#snippet zerocutLead()}
	{#if zerocut.media?.kind === 'print'}
		<div class="frames">
			{#each zerocut.media.frames as f (f.src)}<img
					src={f.src}
					width={f.width}
					height={f.height}
					alt={f.alt}
					loading="lazy"
				/>{/each}
		</div>
	{/if}
{/snippet}

{@render project(
	'code01',
	code01,
	'github.com/ZeroOneDeveloper/Code01',
	'/xp/code01.webp',
	2500,
	codeLead
)}
{@render project(
	'neulbom',
	neulbom,
	'github.com/KH-Programmers/NeulBom_Frontend',
	'/xp/neulbom.webp',
	1727,
	neulbomLead
)}
{@render project(
	'zerocut',
	zerocut,
	'github.com/ZeroOneDeveloper/ZeroCut',
	'/xp/zerocut.webp',
	1343,
	zerocutLead
)}

<!-- ODS: the site itself, live -->
<div class="xp" data-xp="ods" data-w="1180" data-h="860" style="--w:1180px" aria-hidden="true">
	<div class="xp-in">
		<header class="xp-head">
			<div>
				<p class="k">{ods.year} · {ods.role}</p>
				<b class="name">{ods.name}</b>
			</div>
			<p class="sub wide">{ods.card} {ods.stack}</p>
			<ul class="pills">
				{#each ods.links as link (link.href)}<li>
						<a class="pill" href={link.href} {...out}>{link.label} ↗</a>
					</li>{/each}
			</ul>
		</header>
		<div class="xp-body fill">
			<div class="frame live">
				<div class="bar"><i></i><i></i><i></i><span>ods.zero0ne.dev</span></div>
				<div class="live-view">
					<!-- the screenshot shows while the live site loads over it -->
					<img src="/work/ods-overview.webp" width="1578" height="985" alt="" />
					{#if opened.ods}<iframe
							src="https://ods.zero0ne.dev"
							title="ODS 사이트"
							class:ready={odsReady}
							onload={() => (odsReady = true)}
						></iframe>{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<!-- UniqueCode: the team, its bot list site and its bot -->
<div
	class="xp"
	data-xp="uniquecode"
	data-w="1120"
	data-h="840"
	style="--w:1120px"
	aria-hidden="true"
>
	<div class="xp-in">
		<header class="xp-head">
			<div>
				<p class="k">{early[0].year} · 디스코드 봇 팀</p>
				<b class="name">{early[0].name}</b>
			</div>
		</header>
		<div class="xp-body">
			<ul class="rows">
				{#each early as p (p.id)}
					<li>
						<b>{p.name}</b><span>{p.summary}</span>
						{#if p.links[0]}<a href={p.links[0].href} {...out}>{p.links[0].label} ↗</a>{/if}
					</li>
				{/each}
			</ul>
			<div class="pair">
				{@render frame(
					'github.com/paring-chan/uniquebots',
					'/xp/uniquebots.webp',
					'UniqueBots 저장소 화면',
					1000,
					2500
				)}
				{@render frame(
					'koreanbots.dev · FreeAI',
					'/xp/freeai.webp',
					'koreanbots의 FreeAI 소개 화면',
					1000,
					1172
				)}
			</div>
		</div>
	</div>
</div>

<!-- 경력: the whole line -->
<div
	class="xp career"
	data-xp="career"
	data-w="660"
	data-h="650"
	style="--w:660px"
	aria-hidden="true"
>
	<div class="xp-in">
		<header class="xp-head"><p class="k">경력</p></header>
		<div class="xp-body">
			<ul class="timeline">
				{#each careerRows as entry (entry.title)}
					<li class:now={entry.current}>
						<span>{entry.year}</span>
						<i class="rail" aria-hidden="true"></i>
						<div>
							<b>{entry.title}</b><small>{entry.detail.filter(schoolFree).join(' · ')}</small>
						</div>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>

<!-- 기사: what he said, and the company in the news -->
<div class="xp" data-xp="press" data-w="880" data-h="840" style="--w:880px" aria-hidden="true">
	<div class="xp-in">
		<header class="xp-head"><p class="k">기사</p></header>
		<div class="xp-body">
			{#each namedArticles as article (article.href)}
				<a class="article" href={article.href} {...out}>
					{#if article.photo}<figure>
							<img
								src={article.photo.src}
								width={article.photo.width}
								height={article.photo.height}
								alt={article.photo.alt}
								loading="lazy"
							/>
							<figcaption>사진: {article.photo.credit}</figcaption>
						</figure>{/if}
					<p class="meta">{article.outlet} · {article.date}</p>
					{#if article.quote}<blockquote>“{article.quote.text}”</blockquote>{/if}
					<b>{article.headline}</b>
					<p class="sum">{article.summary}</p>
				</a>
			{/each}
			<p class="k gap">회사 소식</p>
			<ul class="news">
				{#each articles as article (article.href)}
					<li>
						<a href={article.href} {...out}
							><b>{article.headline}</b><small>{article.outlet} · {article.date}</small></a
						>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>

<!-- 프로필: the portrait, what he works on, where to find him -->
<div class="xp" data-xp="me" data-w="980" data-h="760" style="--w:980px" aria-hidden="true">
	<div class="xp-in">
		<div class="xp-body split me">
			{#if profile.photo}<img
					class="portrait"
					src={profile.photo}
					width={portrait.width}
					height={portrait.height}
					alt={portrait.alt}
					loading="lazy"
				/>{/if}
			<div class="about">
				<b class="big">{profile.name}</b>
				<p class="en" lang="en">{profile.nameEn}</p>
				<p class="role">{profile.company.name} {profile.role}</p>
				<ul class="focus">
					{#each focusAreas as area (area.title)}
						<li><b>{area.title}</b><span>{area.body}</span></li>
					{/each}
				</ul>
				<ul class="pills">
					{#each [...cardLinks, ...scholar] as link (link.href)}
						<li><a class="pill" href={link.href} {...out}>{link.label} ↗</a></li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
</div>

<style>
	.xp {
		--ink: #0b0b0b;
		--soft: #4a4a4a;
		--muted: #6b6b6b;
		--line: #e6e6e6;
		--mist: #f2f2f4;
		--violet: #6b3fe0;
		position: fixed;
		left: -4000px;
		top: 0;
		width: 300px;
		height: 300px;
		z-index: 51;
		background: #fff;
		color: var(--ink);
		border-radius: 24px;
		overflow: hidden;
		visibility: hidden;
		letter-spacing: -0.02em;
		box-shadow: 0 40px 120px rgba(0, 0, 0, 0.35);
	}
	.xp:global(.anim) {
		transition:
			left 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
			top 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
			width 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
			height 0.55s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.xp:global(.open) {
		visibility: visible;
	}
	.xp-in {
		width: min(var(--w), 94vw);
		height: 100%;
		display: flex;
		flex-direction: column;
		opacity: 0;
		transition: opacity 0.3s;
	}
	.xp:global(.open.shown) .xp-in {
		opacity: 1;
		transition-delay: 0.18s;
	}
	.xp.violet {
		background: linear-gradient(155deg, #f5f1ff 0%, #ece5fc 60%, #e4dafa 100%);
		color: #1a1523;
	}
	.xp.dark {
		background: #0b0b0b;
		color: #fff;
	}
	ul,
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.k {
		font-size: 13px;
		font-weight: 700;
		color: var(--muted);
	}
	.violet .k {
		color: #7a6aa8;
	}
	.k.gap {
		margin: 28px 0 12px;
	}
	.pills {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		font-weight: 700;
		padding: 7px 11px;
		border-radius: 999px;
		background: var(--mist);
		white-space: nowrap;
	}
	.pill:hover {
		background: #e6e6ea;
	}
	.violet .pill {
		background: #fff;
	}
	.violet .pill.go {
		background: var(--violet);
		color: #fff;
	}
	.dark .pill {
		background: #fff;
		color: #0b0b0b;
	}
	.si {
		width: 16px;
		height: 16px;
	}

	.xp-head {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 24px 32px 18px;
	}
	.xp-head > :last-child:not(:first-child) {
		margin-left: auto;
	}
	.xp-head .pills {
		margin-left: auto;
		justify-content: flex-end;
	}
	.name {
		display: block;
		font-size: 28px;
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.15;
	}
	.sub {
		font-size: 14px;
		color: #3d3552;
		margin-top: 2px;
	}
	.sub.wide {
		color: var(--soft);
		max-width: 520px;
	}
	.appicon {
		width: 44px;
		height: 44px;
		border-radius: 11px;
	}
	.tl {
		width: 30px;
		height: 30px;
	}
	.xp-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 0 32px 32px;
		scrollbar-width: thin;
	}
	.xp-body.fill {
		display: flex;
	}

	/* a browser window around a screenshot or a live page */
	.frame {
		border-radius: 14px;
		overflow: hidden;
		background: #fff;
		border: 1px solid rgba(0, 0, 0, 0.08);
		box-shadow: 0 16px 40px rgba(20, 14, 40, 0.14);
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 9px 12px;
		background: #f4f4f6;
		border-bottom: 1px solid var(--line);
		flex: none;
	}
	.bar i {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: #d9d9de;
	}
	.bar span {
		margin: 0 auto;
		font-size: 12px;
		color: var(--muted);
		padding-right: 40px;
	}
	.view {
		overflow-y: auto;
		overscroll-behavior: contain;
		flex: 1;
		min-height: 0;
	}
	.view img {
		display: block;
		width: 100%;
		height: auto;
	}
	.frame.live {
		flex: 1;
	}
	.live-view {
		position: relative;
		flex: 1;
		background: #f7f8fa;
	}
	.live-view img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		object-position: top;
	}
	.live-view iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		background: #fff;
		opacity: 0;
		transition: opacity 0.3s;
	}
	.live-view iframe.ready {
		opacity: 1;
	}

	/* 최근 글 */
	.covers {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 22px 20px;
	}
	.covers a {
		display: flex;
		flex-direction: column;
	}
	.covers img,
	.covers .blank {
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: 12px;
		background: var(--mist);
		border: 1px solid var(--line);
	}
	.covers .d {
		font-size: 12px;
		color: var(--muted);
		margin-top: 12px;
	}
	.covers b {
		font-size: 16px;
		line-height: 1.45;
		margin-top: 4px;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
	}
	.covers em {
		font-style: normal;
		font-size: 13px;
		color: var(--soft);
		line-height: 1.55;
		margin-top: 6px;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
	}
	.covers a:hover b {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	/* AXIT */
	.violet .xp-body > .frame .view {
		max-height: none;
	}
	.strip {
		display: flex;
		gap: 14px;
		overflow-x: auto;
		padding-bottom: 6px;
	}
	.strip li {
		flex: none;
	}
	.strip img {
		height: 320px;
		width: auto;
		border-radius: 10px;
		box-shadow: 0 8px 24px rgba(60, 30, 140, 0.14);
	}

	/* Threads */
	.feed {
		display: flex;
		flex-direction: column;
		gap: 12px;
		scrollbar-color: #444 transparent;
	}
	.feed iframe {
		flex-shrink: 0;
		width: 100%;
		height: 420px;
		border: 0;
		border-radius: 16px;
		background: #fff;
	}

	/* 연구 */
	.papers li {
		padding: 22px 0;
		border-top: 1px solid var(--line);
	}
	.papers li:first-child {
		border-top: 0;
		padding-top: 4px;
	}
	.meta {
		font-size: 13px;
		color: var(--muted);
	}
	.tag {
		display: inline-block;
		font-size: 12px;
		font-weight: 700;
		padding: 2px 8px;
		border-radius: 6px;
		background: var(--mist);
		color: var(--ink);
		margin-right: 8px;
	}
	.papers h4 {
		font-size: 19px;
		font-weight: 700;
		line-height: 1.45;
		margin-top: 8px;
	}
	.papers .en {
		font-size: 14px;
		color: var(--soft);
		margin-top: 2px;
	}
	.authors {
		font-size: 14px;
		color: var(--soft);
		margin-top: 8px;
	}
	.authors b {
		color: var(--ink);
	}
	.sum {
		font-size: 15px;
		color: var(--soft);
		line-height: 1.65;
		margin-top: 10px;
	}
	.papers .pill {
		margin-top: 14px;
	}

	/* projects */
	.split {
		display: grid;
		grid-template-columns: 300px 1fr;
		gap: 28px;
		align-items: start;
	}
	.split > .frame {
		max-height: 100%;
		height: 100%;
	}
	.split .view {
		max-height: calc(min(840px, 90vh) - 150px);
	}
	.about .sum {
		margin-top: 16px;
	}
	.stack {
		font-size: 13px;
		color: var(--muted);
		margin-top: 12px;
	}
	.flow {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
	}
	.flow li {
		font-size: 14px;
		font-weight: 700;
		padding: 10px 14px;
		border-radius: 12px;
		background: var(--mist);
	}
	.flow li.arrow {
		background: none;
		padding: 0 0 0 14px;
		color: var(--muted);
	}
	.logo {
		width: 120px;
		height: 120px;
	}
	.frames {
		display: flex;
		gap: 12px;
		height: 220px;
	}
	.frames img {
		height: 100%;
		width: auto;
		border-radius: 6px;
		box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
	}

	/* UniqueCode */
	.rows li {
		display: grid;
		grid-template-columns: 130px 1fr auto;
		gap: 16px;
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
		font-size: 14px;
		align-items: baseline;
	}
	.rows b {
		font-size: 16px;
	}
	.rows span {
		color: var(--soft);
	}
	.rows a {
		font-size: 13px;
		color: var(--muted);
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;
		margin-top: 24px;
	}
	.pair .view {
		max-height: 440px;
	}

	/* 경력 */
	/* a vertical line down the middle, a dot at each entry, the current one in blue */
	.career .xp-head,
	.career .xp-body {
		padding-left: 56px;
		padding-right: 56px;
	}
	.timeline li {
		display: grid;
		grid-template-columns: 92px 40px 1fr;
	}
	.timeline span {
		font-size: 14px;
		color: var(--muted);
		font-weight: 600;
		padding-top: 18px;
	}
	.timeline li.now span {
		color: #1d4ed8;
	}
	.rail {
		position: relative;
	}
	.rail::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 0;
		bottom: 0;
		width: 2px;
		margin-left: -1px;
		background: #e4e4ea;
	}
	.timeline li:first-child .rail::before {
		top: 28px;
	}
	.timeline li:last-child .rail::before {
		bottom: auto;
		height: 28px;
	}
	.rail::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 22px;
		width: 12px;
		height: 12px;
		margin-left: -6px;
		border-radius: 50%;
		background: #fff;
		border: 2px solid var(--ink);
	}
	.timeline li.now .rail::after {
		background: #1d4ed8;
		border-color: #1d4ed8;
		box-shadow: 0 0 0 5px rgba(29, 78, 216, 0.14);
	}
	.timeline li > div {
		padding: 14px 0 20px 10px;
	}
	.timeline b {
		font-size: 18px;
		display: block;
	}
	.timeline small {
		display: block;
		font-size: 14px;
		color: var(--soft);
		margin-top: 4px;
	}

	/* 기사 */
	.article {
		display: block;
		padding: 18px 0 22px;
		border-bottom: 1px solid var(--line);
	}
	.article:first-child {
		padding-top: 4px;
	}
	.article figure {
		margin: 0 0 14px;
	}
	.article figure img {
		display: block;
		width: 100%;
		height: auto;
		max-height: 360px;
		object-fit: cover;
		border-radius: 14px;
	}
	.article figcaption {
		font-size: 12px;
		color: var(--muted);
		margin-top: 6px;
	}
	.article blockquote {
		margin: 10px 0 0;
		font-size: 20px;
		font-weight: 700;
		line-height: 1.55;
		letter-spacing: -0.03em;
	}
	.article b {
		display: block;
		font-size: 15px;
		margin-top: 12px;
	}
	.article:hover b {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.news li a {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 11px 0;
		border-bottom: 1px solid var(--line);
		font-size: 15px;
	}
	.news b {
		font-weight: 600;
	}
	.news small {
		flex: none;
		font-size: 13px;
		color: var(--muted);
	}
	.news a:hover b {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	/* 프로필 */
	.me {
		padding-top: 32px;
		grid-template-columns: 360px 1fr;
		gap: 36px;
	}
	.portrait {
		width: 100%;
		height: auto;
		border-radius: 18px;
		background: var(--mist);
	}
	.big {
		display: block;
		font-size: 44px;
		font-weight: 800;
		letter-spacing: -0.045em;
		line-height: 1.1;
	}
	.me .en {
		font-size: 17px;
		color: var(--muted);
		margin-top: 6px;
	}
	.role {
		font-size: 18px;
		font-weight: 700;
		margin-top: 18px;
	}
	.focus {
		margin: 22px 0 24px;
	}
	.focus li {
		padding: 12px 0;
		border-top: 1px solid var(--line);
	}
	.focus b {
		display: block;
		font-size: 16px;
	}
	.focus span {
		display: block;
		font-size: 14px;
		color: var(--soft);
		margin-top: 4px;
		line-height: 1.6;
	}
</style>
