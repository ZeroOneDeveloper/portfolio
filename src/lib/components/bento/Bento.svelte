<script lang="ts">
	import { onMount } from 'svelte';
	import { icons } from './brand-icons';
	import { growOnHold } from './grow';
	import {
		avatar,
		axit,
		blog,
		cardLinks,
		career,
		namedArticles,
		papers,
		profile,
		projectById,
		threads
	} from '$lib/content';

	let { recent }: { recent: { slug: string; title: string; publishedAt: string }[] } = $props();

	const code01 = projectById('code01');
	const neulbom = projectById('neulbom');
	const zerocut = projectById('zerocut');
	const ods = projectById('ods');
	const early = ['uniquecode', 'uniquebots', 'freeai'].map(projectById);
	const journals = papers.filter((paper) => paper.kind === '저널');
	// The career card leaves school out: the work and the papers speak for him.
	const careerRows = career.filter(
		(entry) =>
			!entry.title.includes(profile.school.name) && !entry.title.includes(profile.highSchool.name)
	);
	const [talk, preview] = namedArticles;
	// The first sentence of what he said, which stands on its own.
	const quote = talk.quote?.text.split(/(?<=다\.)\s/)[0] ?? '';
	const appStore = axit.stores.find((store) => store.label === 'App Store');
	const googlePlay = axit.stores.find((store) => store.label === 'Google Play');
	const shortDate = (iso: string) => iso.slice(5, 10).replace('-', '.');
	const embedOf = (url: string) => url.replace(/\/$/, '') + '/embed';
	const out = { target: '_blank', rel: 'noopener' } as const;

	let root: HTMLElement;
	let feed: HTMLElement;
	let showFeed = $state(false);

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
		const stop = growOnHold(root, () => (showFeed = true));
		return () => {
			window.removeEventListener('message', onMessage);
			stop();
		};
	});
</script>

<div class="bento page" bind:this={root}>
	<!-- The first screen: who he is, what he is building, what he writes and what he has published -->
	<section id="now" class="first grid" aria-label="소개">
		<div class="c me">
			<img
				class="avatar"
				src={avatar.src}
				width={avatar.width}
				height={avatar.height}
				alt={avatar.alt}
			/>
			<h1>{profile.name}<span lang="en">{profile.nameEn}</span></h1>
			<p>{profile.company.name} {profile.role}</p>
			<ul class="pills">
				{#each cardLinks as link (link.href)}
					<li><a class="pill" href={link.href} {...out}>{link.label} ↗</a></li>
				{/each}
			</ul>
		</div>

		<div class="c axit" id="axit">
			<p class="k">지금 만드는 것</p>
			<div class="brand">
				<img src={axit.icon.src} width="60" height="60" alt={axit.icon.alt} />
				<h2>{axit.name}</h2>
			</div>
			<p class="lead">{axit.tagline}.<br />개발을 총괄합니다.</p>
			<p class="meta">{axit.released.slice(0, 7)} App Store 출시</p>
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
			<figure class="shot">
				<img
					src={axit.chat.src}
					width={axit.chat.width}
					height={axit.chat.height}
					alt={axit.chat.alt}
					loading="eager"
				/>
			</figure>
		</div>

		<div class="c posts">
			<p class="k">최근 글</p>
			<ul>
				{#each recent as post (post.slug)}
					<li>
						<a href="{blog.path}/{post.slug}"
							><span>{shortDate(post.publishedAt)}</span><em>{post.title}</em></a
						>
					</li>
				{/each}
			</ul>
			<a class="more" href={blog.path}>블로그 전체 보기 →</a>
		</div>

		<div class="c th" data-panel>
			<svg class="tl" viewBox="0 0 24 24" role="img" aria-label="Threads"
				><path fill="currentColor" d={icons.threads} /></svg
			>
			<b>{threads.handle}</b>
			<a class="pill" href={threads.href} {...out}>팔로우 ↗</a>
		</div>

		<div class="c rs" id="research">
			<p class="k">연구</p>
			<p class="big">국제 저널 논문 {journals.length}편</p>
			<ul>
				{#each journals as paper (paper.href)}
					<li>
						<a href={paper.href} {...out}
							>{paper.short ?? paper.title}<small>{paper.venue} · {paper.date.slice(0, 4)}</small
							></a
						>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<section id="projects" class="sec" aria-labelledby="projects-title">
		<h3 id="projects-title">작업</h3>
		<div class="grid">
			<div class="c w code">
				<p class="k">{code01.year} · {code01.role}</p>
				<h4>{code01.name}</h4>
				<p>{code01.card}</p>
				{#if code01.media?.kind === 'flow'}
					<ol class="flow" aria-label={code01.media.caption}>
						{#each code01.media.steps as step, i (step)}
							{#if i > 0}<li class="arrow" aria-hidden="true">→</li>{/if}
							<li>{step}</li>
						{/each}
					</ol>
				{/if}
				<p class="meta">
					{#each code01.links as link, i (link.href)}{#if i > 0}{' · '}{/if}<a
							href={link.href}
							{...out}>{link.label} ↗</a
						>{/each}
				</p>
			</div>

			<div class="c w nb">
				<p class="k">{neulbom.year} · {neulbom.role}</p>
				{#if neulbom.media?.kind === 'logo'}
					<img
						src={neulbom.media.image.src}
						width="92"
						height="92"
						alt={neulbom.media.image.alt}
						loading="lazy"
					/>
				{/if}
				<h4>늘봄</h4>
				<p>{neulbom.card}</p>
				<p class="meta">
					{#each neulbom.links as link (link.href)}<a href={link.href} {...out}>{link.label} ↗</a
						>{/each}
				</p>
			</div>

			<div class="c w zc">
				<p class="k">{zerocut.year} · {zerocut.role}</p>
				{#if zerocut.media?.kind === 'print'}
					<div class="fr">
						{#each zerocut.media.frames as frame (frame.src)}
							<img
								src={frame.src}
								width={frame.width}
								height={frame.height}
								alt={frame.alt}
								loading="lazy"
							/>
						{/each}
					</div>
				{/if}
				<h4>{zerocut.name}</h4>
				<p>{zerocut.card}</p>
				<p class="meta">
					{#each zerocut.links as link, i (link.href)}{#if i > 0}{' · '}{/if}<a
							href={link.href}
							{...out}>{link.label} ↗</a
						>{/each}
				</p>
			</div>

			<div class="c w ods">
				<div class="t">
					<p class="k">{ods.year} · {ods.role}</p>
					<h4>{ods.name}</h4>
					<p>{ods.card}</p>
					<p class="meta">
						{#each ods.links as link (link.href)}<a href={link.href} {...out}>{link.label} ↗</a
							>{/each}
					</p>
				</div>
				{#if ods.media?.kind === 'screen'}
					<img
						src={ods.media.image.src}
						width={ods.media.image.width}
						height={ods.media.image.height}
						alt={ods.media.image.alt}
						loading="lazy"
					/>
				{/if}
			</div>

			<div class="c w uc">
				<p class="k">{early[0].year} · 디스코드 봇 팀</p>
				<ul>
					{#each early as project (project.id)}
						<li>
							{#if project.links[0]}<a href={project.links[0].href} {...out}>{project.name}</a
								>{:else}{project.name}{/if}
							<span>{project.card}</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>

	<section class="sec" aria-labelledby="career-title">
		<h3 id="career-title">경력과 기사</h3>
		<div class="grid">
			<div class="c cr" id="career">
				<p class="k">경력</p>
				<ul>
					{#each careerRows as entry (entry.title)}
						<li class:now={entry.current}><span>{entry.year}</span>{entry.title}</li>
					{/each}
				</ul>
			</div>

			<div class="c pr" id="news">
				<p class="k">기사</p>
				<a class="quote" href={talk.href} {...out}>
					<blockquote>“{quote}”</blockquote>
					<p class="src">{talk.outlet} · {talk.date} · {talk.card}</p>
				</a>
				<a class="row2" href={preview.href} {...out}
					><small>{preview.outlet} · {preview.date}</small>{preview.card}</a
				>
			</div>
		</div>
	</section>

	<!-- The Threads card unfolds into this: his newest posts, as Threads shows them -->
	<div class="thx" bind:this={feed} aria-hidden="true">
		<div class="thx-in">
			<div class="thx-head">
				<svg class="tl" viewBox="0 0 24 24" aria-hidden="true"
					><path fill="currentColor" d={icons.threads} /></svg
				>
				<b>{threads.handle}</b>
				<a class="pill" href={threads.href} {...out}>Threads에서 보기 ↗</a>
			</div>
			<div class="thx-feed">
				{#if showFeed}
					{#each threads.recent as url (url)}
						<iframe src={embedOf(url)} title="Threads 글" loading="lazy" scrolling="no"></iframe>
					{/each}
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	/* on .c too: an enlarged card is a copy placed outside .bento */
	.bento,
	.c {
		--ink: #0b0b0b;
		--soft: #4a4a4a;
		--muted: #6b6b6b;
		--line: #e6e6e6;
		--mist: #f2f2f4;
		--violet: #6b3fe0;
		letter-spacing: -0.02em;
	}
	.bento {
		padding-top: 8px;
	}
	ul,
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		grid-auto-rows: 96px;
		gap: 16px;
	}
	.c {
		background: #fff;
		border-radius: 24px;
		padding: 26px 28px;
		position: relative;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}
	.k {
		font-size: 13px;
		font-weight: 700;
		color: var(--muted);
		letter-spacing: 0;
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
		transition: background-color 0.15s;
	}
	.pill:hover {
		background: #e6e6ea;
	}
	.si {
		width: 16px;
		height: 16px;
		flex: none;
	}
	.more {
		margin-top: auto;
		font-size: 14px;
		font-weight: 600;
		color: var(--soft);
	}
	a:hover {
		text-decoration: none;
	}

	/* the first screen */
	.me {
		grid-column: span 4;
		grid-row: span 4;
	}
	.avatar {
		width: 88px;
		height: 88px;
		border-radius: 50%;
		object-fit: cover;
		background: #f2f2f2;
	}
	.me h1 {
		font-size: 42px;
		font-weight: 800;
		letter-spacing: -0.045em;
		margin-top: 18px;
		line-height: 1.1;
	}
	.me h1 span {
		display: block;
		font-size: 16px;
		font-weight: 500;
		color: var(--muted);
		letter-spacing: -0.01em;
		margin-top: 6px;
	}
	.me > p {
		margin-top: 18px;
		font-size: 17px;
		font-weight: 600;
		line-height: 1.6;
		letter-spacing: -0.025em;
	}
	.me .pills {
		margin-top: auto;
	}

	.axit {
		grid-column: span 8;
		grid-row: span 4;
		background: linear-gradient(155deg, #f5f1ff 0%, #ece5fc 60%, #e4dafa 100%);
		color: #1a1523;
	}
	.axit .k {
		color: #7a6aa8;
	}
	.axit .brand {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: 14px;
	}
	.axit .brand img {
		width: 60px;
		height: 60px;
		border-radius: 15px;
		box-shadow: 0 6px 18px rgba(40, 20, 90, 0.18);
	}
	.axit h2 {
		font-size: 56px;
		font-weight: 800;
		letter-spacing: -0.05em;
		line-height: 1;
	}
	.axit .lead {
		font-size: 18px;
		color: #3d3552;
		margin-top: 18px;
		max-width: 380px;
		line-height: 1.55;
	}
	.axit .meta {
		font-size: 13px;
		color: #7a6aa8;
		margin-top: 12px;
	}
	.axit .pills {
		margin-top: auto;
		position: relative;
		z-index: 1;
	}
	.axit .pill {
		background: #fff;
		color: #1a1523;
		padding: 8px 13px 8px 11px;
		font-size: 14px;
		box-shadow: 0 1px 0 rgba(40, 20, 90, 0.06);
	}
	.axit .pill:hover {
		background: #f7f4ff;
	}
	.axit .pill.go {
		background: var(--violet);
		color: #fff;
		padding: 8px 14px;
	}
	.axit .pill.go:hover {
		background: #5b31cc;
	}
	.shot {
		position: absolute;
		right: 36px;
		top: 36px;
		width: 340px;
		margin: 0;
		border-radius: 20px;
		overflow: hidden;
		border: 1px solid rgba(60, 30, 140, 0.08);
		box-shadow: 0 24px 50px rgba(60, 30, 140, 0.2);
	}
	.shot img {
		display: block;
		width: 100%;
		height: auto;
	}

	.posts {
		grid-column: span 5;
		grid-row: span 3;
	}
	.posts ul {
		margin-top: 6px;
	}
	.posts li a {
		padding: 11px 0;
		border-bottom: 1px solid var(--line);
		font-size: 15px;
		font-weight: 600;
		display: flex;
		gap: 14px;
		line-height: 1.45;
	}
	.posts li a:hover {
		color: var(--soft);
	}
	/* one line on the wide grid, two on a phone */
	.posts li em {
		font-style: normal;
		min-width: 0;
		overflow: hidden;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 1;
		line-clamp: 1;
	}
	.posts li span {
		font-size: 12px;
		color: var(--muted);
		font-weight: 500;
		flex: none;
		padding-top: 2px;
	}

	.th {
		grid-column: span 3;
		grid-row: span 3;
		background: #0b0b0b;
		color: #fff;
	}
	.tl {
		width: 40px;
		height: 40px;
		flex: none;
	}
	.th b {
		margin-top: auto;
		font-size: 28px;
		font-weight: 800;
		letter-spacing: -0.03em;
	}
	.th .pill {
		margin-top: 18px;
		background: #fff;
		color: #0b0b0b;
		align-self: flex-start;
	}

	.rs {
		grid-column: span 4;
		grid-row: span 3;
	}
	.rs .big {
		font-size: 30px;
		font-weight: 800;
		letter-spacing: -0.04em;
		margin-top: 8px;
	}
	.rs li {
		margin-top: 12px;
		font-size: 15px;
		font-weight: 600;
		line-height: 1.45;
	}
	.rs li a:hover {
		color: var(--soft);
	}
	.rs small {
		display: block;
		font-size: 13px;
		color: var(--muted);
		font-weight: 500;
	}

	/* sections */
	.sec {
		margin-top: 72px;
	}
	.sec h3 {
		font-size: 30px;
		font-weight: 800;
		letter-spacing: -0.04em;
		margin: 0 0 18px 4px;
	}
	.w h4 {
		font-size: 26px;
		font-weight: 800;
		letter-spacing: -0.035em;
	}
	.w p {
		font-size: 15px;
		color: var(--soft);
		margin-top: 6px;
		line-height: 1.55;
	}
	.w .k {
		font-size: 13px;
		color: var(--muted);
		margin: 0;
	}
	.w .meta {
		font-size: 13px;
		color: var(--muted);
		margin-top: auto;
		padding-top: 12px;
	}
	.w .meta a:hover {
		color: var(--ink);
	}
	.code {
		grid-column: span 6;
		grid-row: span 3;
	}
	.flow {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 22px;
		flex-wrap: wrap;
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
		padding: 0;
		color: var(--muted);
		font-weight: 400;
	}
	.nb {
		grid-column: span 3;
		grid-row: span 3;
	}
	.nb img {
		width: 92px;
		height: 92px;
		margin: 6px 0 14px;
	}
	.zc {
		grid-column: span 3;
		grid-row: span 3;
	}
	.fr {
		display: flex;
		gap: 10px;
		margin: 4px 0 12px;
		height: 120px;
	}
	.fr img {
		height: 100%;
		width: auto;
		border-radius: 6px;
		box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
	}
	.ods {
		grid-column: span 6;
		grid-row: span 3;
		flex-direction: row;
		gap: 24px;
		padding-right: 0;
	}
	.ods .t {
		display: flex;
		flex-direction: column;
		flex: 1;
	}
	.ods > img {
		width: 58%;
		height: calc(100% + 52px);
		margin: -26px 0;
		object-fit: contain;
		object-position: center;
		background: #f7f8fa;
		border-left: 1px solid var(--line);
	}
	.uc {
		grid-column: span 6;
		grid-row: span 3;
	}
	.uc ul {
		margin-top: 8px;
	}
	.uc li {
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: 16px;
		font-weight: 700;
	}
	.uc li a:hover {
		color: var(--soft);
	}
	.uc li span {
		font-size: 14px;
		color: var(--soft);
		font-weight: 500;
	}
	.cr {
		grid-column: span 6;
		grid-row: span 3;
	}
	.cr ul {
		margin-top: 6px;
	}
	.cr li {
		display: grid;
		grid-template-columns: 92px 1fr;
		padding: 8px 0;
		border-bottom: 1px solid var(--line);
		font-size: 16px;
		font-weight: 700;
	}
	.cr li span {
		font-size: 13px;
		color: var(--muted);
		font-weight: 600;
		padding-top: 2px;
	}
	.cr li.now span {
		color: #1d4ed8;
	}
	.pr {
		grid-column: span 6;
		grid-row: span 3;
	}
	.pr blockquote {
		margin: 14px 0 0;
		font-size: 22px;
		font-weight: 700;
		line-height: 1.5;
		letter-spacing: -0.03em;
	}
	.pr .quote:hover blockquote {
		color: var(--soft);
	}
	.pr .src {
		font-size: 13px;
		color: var(--muted);
		margin-top: 10px;
	}
	.pr .row2 {
		margin-top: auto;
		padding-top: 16px;
		border-top: 1px solid var(--line);
		font-size: 15px;
		font-weight: 600;
	}
	.pr .row2:hover {
		color: var(--soft);
	}
	.pr .row2 small {
		display: block;
		font-size: 13px;
		color: var(--muted);
		font-weight: 500;
		margin-bottom: 4px;
	}

	/* held under the pointer, a card grows to fill most of the screen (./grow.ts) */
	@media (hover: hover) {
		.c {
			transition:
				transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1),
				box-shadow 0.3s;
		}
		.c::after {
			content: '';
			position: absolute;
			left: 0;
			top: 0;
			height: 3px;
			width: 0;
			background: var(--violet);
			z-index: 3;
			pointer-events: none;
		}
		.c.th::after {
			background: #fff;
		}
		.c:global(.arming) {
			transform: translateY(-3px);
			box-shadow: 0 18px 40px rgba(20, 14, 40, 0.12);
		}
		.c:global(.arming)::after {
			width: 100%;
			transition: width 0.7s linear;
		}
	}
	:global(.bento-overlay) {
		position: fixed;
		inset: 0;
		z-index: 50;
		background: rgba(18, 12, 36, 0);
		transition: background 0.45s;
		cursor: zoom-out;
	}
	:global(.bento-overlay.on) {
		background: rgba(18, 12, 36, 0.55);
	}
	.c:global(.zclone) {
		position: fixed;
		margin: 0;
		z-index: 51;
		transform-origin: 0 0;
		transition:
			transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
			box-shadow 0.55s;
		box-shadow: 0 40px 120px rgba(0, 0, 0, 0.35);
		cursor: zoom-out;
	}
	.c:global(.zclone)::after {
		display: none;
	}
	:global(html.bento-lock) {
		overflow: hidden;
	}
	.thx {
		position: fixed;
		left: -2000px;
		top: 0;
		width: 300px;
		height: 300px;
		z-index: 51;
		background: #0b0b0b;
		border-radius: 24px;
		overflow: hidden;
		visibility: hidden;
		box-shadow: 0 40px 120px rgba(0, 0, 0, 0.4);
	}
	.thx:global(.anim) {
		transition:
			left 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
			top 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
			width 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
			height 0.55s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.thx:global(.open) {
		visibility: visible;
	}
	.thx-in {
		width: 620px;
		height: 100%;
		display: flex;
		flex-direction: column;
		opacity: 0;
		transition: opacity 0.3s;
	}
	.thx:global(.open.shown) .thx-in {
		opacity: 1;
		transition-delay: 0.18s;
	}
	.thx-head {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 22px 28px 18px;
		color: #fff;
	}
	.thx-head .tl {
		width: 30px;
		height: 30px;
	}
	.thx-head b {
		font-size: 20px;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.thx-head .pill {
		margin-left: auto;
		background: #fff;
		color: #0b0b0b;
	}
	.thx-feed {
		flex: 1;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 0 28px 28px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		scrollbar-width: thin;
		scrollbar-color: #444 transparent;
	}
	.thx-feed iframe {
		flex-shrink: 0;
		width: 100%;
		height: 420px;
		border: 0;
		border-radius: 16px;
		background: #fff;
	}

	@media (max-width: 1100px) {
		.shot {
			width: 300px;
		}
	}
	@media (max-width: 700px) {
		.bento {
			padding-top: 4px;
		}
		.grid {
			grid-template-columns: 1fr 1fr;
			grid-auto-rows: auto;
			gap: 12px;
		}
		.me,
		.axit,
		.posts,
		.rs,
		.code,
		.ods,
		.uc,
		.cr,
		.pr,
		.th {
			grid-column: span 2;
			grid-row: auto;
		}
		.nb,
		.zc {
			grid-column: span 1;
			grid-row: auto;
		}
		.c {
			padding: 22px;
		}
		.avatar {
			width: 72px;
			height: 72px;
		}
		.me h1 {
			font-size: 34px;
		}
		.me .pills {
			margin-top: 20px;
		}
		.axit h2 {
			font-size: 42px;
		}
		.axit .brand img {
			width: 48px;
			height: 48px;
			border-radius: 12px;
		}
		.axit .lead {
			max-width: 100%;
			font-size: 16px;
		}
		.axit .pills {
			flex-direction: column;
			align-items: flex-start;
			margin-top: 18px;
		}
		.shot {
			position: relative;
			right: auto;
			top: auto;
			width: 100%;
			margin-top: 22px;
			border-radius: 16px;
			max-height: 340px;
		}
		.th {
			min-height: 200px;
		}
		.th .tl {
			width: 36px;
			height: 36px;
			margin-bottom: 28px;
		}
		.th b {
			font-size: 24px;
		}
		.posts .more {
			margin-top: 18px;
		}
		.posts li em {
			-webkit-line-clamp: 2;
			line-clamp: 2;
		}
		.fr {
			height: 90px;
		}
		.ods {
			flex-direction: column;
			padding-right: 22px;
		}
		.ods > img {
			width: 100%;
			height: auto;
			margin: 14px 0 0;
			border-radius: 12px;
			border-left: 0;
		}
		.sec {
			margin-top: 44px;
		}
		.sec h3 {
			font-size: 24px;
		}
		.cr li {
			grid-template-columns: 72px 1fr;
			font-size: 15px;
		}
		.pr blockquote {
			font-size: 18px;
		}
	}
</style>
