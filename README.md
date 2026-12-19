# ZerOne 포트폴리오

송찬우(Chanwoo Song)의 포트폴리오, https://www.zero0ne.dev

## 내용 고치기

- 문구, 링크, AXIT, 프로젝트, 논문, 기사는 모두 `src/lib/content.ts`에 있습니다. 화면 코드를 건드리지 않고 이 파일만 고치면 됩니다.
- 프로필 사진은 `src/lib/profile/`에 jpg, png, webp 중 한 장을 두면 첫 화면 이름 옆에 자동으로 나옵니다. 파일 이름은 이미지 검색에 쓰이니 `chanwoo-song.webp`처럼 이름을 넣어 주세요.
- 프로젝트와 AXIT 이미지는 `static/work/`, 늘봄 로고는 `static/projects/web/`에 있습니다. 고교 탐구 그림은 이미지 파일이 아니라 `src/lib/components/figures/`의 SVG 컴포넌트입니다.

## 블로그

- `/blog`에 Medium(@zeroone-dev)에 올린 글을 옮겨 둡니다. 글 하나가 `src/lib/blog/posts/<slug>.json` 파일 하나입니다. 글의 그림과 영상은 이 저장소가 아니라 CDN(CloudFront, S3 `zerone-media`의 `blog/<slug>/`)에 있고, 글 JSON에는 원래 경로(`/blog/<slug>/<파일>`)가 그대로 남아 페이지를 만들 때 CDN 주소로 바뀝니다(`src/lib/blog/media.ts`). 2026-12-16에 옮겼습니다. 배포마다 2.6GB가 실려 Vercel 용량을 넘었기 때문입니다. 옛 주소로 오는 요청은 CDN으로 넘겨 줍니다. 「판단의 층」 보고서 PDF만 `static/blog/2026-11-27-the-judgment-layer/`에 남아 있습니다. Medium의 GIF는 MP4로 바꿔 둡니다.
- Medium 글 id, Medium 주소, 블로그 slug, 대시보드 id의 짝은 `src/lib/blog/medium-map.json`에 있습니다.
- 새 글 가져오기(Node 22, ffmpeg 필요):

```bash
node scripts/import-medium.mjs --id <Medium 글 id> --slug 2026-10-21-some-title  # 새 글 하나
node scripts/import-medium.mjs --id <Medium 글 id>  # 이미 있는 글 다시 가져오기
node scripts/import-medium.mjs  # 전부
```

- 글은 Medium에 올라간 그대로 옮깁니다. Medium 리다이렉트 링크와 Facebook 추적 링크는 원래 주소로 풀고, 다른 Medium 글로 가는 링크는 블로그 글로 바꿉니다.
- `/blog/rss.xml`(RSS), `/sitemap.xml`, `/llms.txt`의 블로그 목록은 배포할 때 글 파일로 만들어집니다.

## 검색 노출 (SEO · GEO)

- 검색 결과와 공유 링크에 나오는 제목, 설명, 카드 이미지는 `content.ts`의 `meta`에 있습니다. 카드 이미지는 `static/og.png`(1200×630)입니다.
- 검색엔진이 읽는 구조화 데이터(schema.org JSON-LD)는 `src/lib/seo.ts`가 `content.ts`로 만듭니다. 화면에 링크로 두지 않을 프로필(위키데이터 항목, LinkedIn 등)은 `content.ts`의 `otherProfiles`에 URL을 넣으면 `sameAs`에 들어갑니다.
- AI 어시스턴트용 요약 `/llms.txt`도 배포할 때 `content.ts`와 블로그 글로 만들어집니다. `robots.txt`는 `static/`에, `sitemap.xml`은 `src/routes/sitemap.xml/`에 있습니다.

## 개발

```bash
pnpm install
pnpm dev     # 로컬 서버
pnpm check   # 타입 검사
pnpm lint    # Prettier + ESLint
pnpm build   # 프로덕션 빌드
```

Node 22가 필요합니다(`package.json`의 `engines`).

## 배포

Vercel에서 Cloudflare Workers(`zerone-portfolio`)로 옮기는 중입니다(2026-12-19). 페이지는 모두 배포할 때 미리 만들어(prerender) `build/`에 정적 파일로 둡니다(`@sveltejs/adapter-static`). Cloudflare는 이 파일을 Worker를 거치지 않고 바로 내주고, 정적 파일 요청에는 요금도 한도도 없습니다. 파일에 없는 주소만 `cloudflare/worker.ts`가 받습니다. 옛 글 그림·영상 주소(`/blog/<slug>/<파일>`)는 CDN으로 308, 나머지는 `404.html`을 404로 돌려줍니다. 설정은 `wrangler.jsonc`, 응답 헤더는 `static/_headers`에 있습니다.

```bash
pnpm build && wrangler-ei deploy   # EI 서버에서만 됩니다(IP를 묶은 배포 토큰)
```

도메인을 Cloudflare로 옮기기 전까지는 Vercel도 `master`를 빌드합니다. Vercel이 빌드할 때(`VERCEL=1`)는 `@sveltejs/adapter-vercel`과 Vercel Web Analytics를 쓰고, 그 밖의 빌드는 Cloudflare용입니다(`svelte.config.js`, `vite.config.ts`).

## Blog traffic analytics

Production uses the maintained `@vercel/analytics/sveltekit` SDK (2.0.1), in builds made by
Vercel only (`$lib/vercel`); a Cloudflare build has no analytics. Root layout
initializes its supported SPA subscription only on zero0ne.dev/www.zero0ne.dev;
`filterBlogEvent` accepts pageviews only for `/blog` and the exact published paths
generated from the same server post list as RSS. Every event drops query and hash;
preview hosts, admin, RSS, unknown articles and custom events are rejected. No
application visitor identity, cookies, database or analytics credentials are added.
RSS retains full-navigation `data-sveltekit-reload`.

Vercel Hobby includes 50,000 events/month and one month of reporting; collection
is capped rather than billed for overages. Official UI metrics are read by the
existing Mac dashboard collector, not by SSR or an API token. Visitor counts use
Vercel's privacy-preserving identity discarded after 24h: not people, sessions,
followers or reads. Never add overlapping reporting-window snapshots together.
See https://vercel.com/docs/analytics/limits-and-pricing,
https://vercel.com/docs/analytics/quickstart and
https://vercel.com/docs/analytics/privacy-policy.

Validate: Node22 `npm run check`, `npm run build`, and
`node --experimental-strip-types --test tests/blog-analytics.test.mjs`.

## English blog review workflow

`/en/blog`, `/en/blog/<slug>` and `/en/blog/rss.xml` reuse the Korean blog components
and renderer. Korean source JSON, Medium identifiers and media remain authoritative.
Translations live separately in `src/lib/blog/translations/en/<slug>.json` with
`language: "en"`, `translationOf`, exact raw-file `sourceSha256`, `sourceUpdatedAt`,
`review` and writer/artifact provenance. Keep the historical `publishedAt`, cover,
media paths, dimensions, order and block structure. Only text changes; Facebook
`__cft__`/`__tn__` tracking removal is allowed without changing destinations.
Reading time is calculated from English words at 200 words/minute.

A translation is public only with `review.status: "approved"`, nonempty
`approvedBy`/`approvedAt` and matching source/media validation. These fields record
an actual separate English approval; Korean publication never implies approval.
Source drift fails closed and needs renewed review. The included Claude Opus 5.5
sample remains `draft` and must not be promoted merely for a preview.

Drafts are visible only when build-time `VERCEL_ENV=preview`, or with no
`VERCEL_ENV` and the explicit local `BLOG_TRANSLATION_PREVIEW=1` flag. A production
build ignores that local flag. Vite embeds only the preview boolean from these build-time shell values;
rebuild after changing them. All pages in draft preview mode carry `noindex,
nofollow` (including Korean pages with preview sibling links). Draft article and
list pages also carry a review notice. RSS, sitemap, llms and analytics registries
always use approved translations only, even in preview. Preview hosts retain the
existing analytics rejection. No telemetry aggregate is verified by these tests.

Default builds currently show an empty English list/feed, and English sample URLs 404. There is no Korean fallback. Untranslated Korean articles have no English
sibling link or hreflang. Approved pairs receive reciprocal self-canonical locale
SEO and sitemap xhtml alternates; draft pairs have no public alternates. A Korean
preview sibling link is explicitly marked as a review draft. The portfolio home
remains Korean and is labelled that way in English blog navigation.

Node 22 validation:

```bash
pnpm check
node --experimental-strip-types --test tests/blog-translation.test.mjs tests/blog-analytics.test.mjs
pnpm build
# Deliberate local draft review; never a production publishing command:
BLOG_TRANSLATION_PREVIEW=1 pnpm build
pnpm preview --host 127.0.0.1
```

No publishing helper, dashboard approval, schedule or SNS copy is changed. Review
and merge/deploy authorization are separate from this draft PR. `@types/node` is a
pinned development-only type dependency for the built-in SHA256 validation;
there is no i18n library or paid service.

Approved localized diagrams may use `localizedMedia`: an ordered source/translation mapping with SHA256 for both files and a separate explicit approval. The build verifies every local file hash before structural comparison; missing, reordered, changed or unapproved mappings fail closed. Korean source hash, dates, cover and all other structural/link gates still apply. `translationPublishedAt` records the English release separately from the historical Korean publication date. AXIT part1 is the only newly approved English edition.
