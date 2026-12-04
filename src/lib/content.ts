// Everything the page says lives here, so updating the portfolio means editing data,
// not markup. Keep entries factual and linkable.

import recentThreads from './threads-recent.json';

export interface Link {
	label: string;
	href: string;
}

/**
 * The studio portrait: any jpg, png or webp placed in src/lib/profile/ (the first one, by
 * name). With none there the opening shows his name and introduction alone. A portrait
 * shot on pure white blends into the page, which is white too, and lets the field of 0s
 * and 1s behind the opening run through its background up to the person.
 */
const portraitFiles = import.meta.glob<string>(
	'./profile/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
	{ eager: true, query: '?url', import: 'default' }
);
const portraitUrl: string | null =
	Object.keys(portraitFiles)
		.sort()
		.map((path) => portraitFiles[path])[0] ?? null;

export const profile = {
	name: '송찬우',
	familyName: '송',
	givenName: '찬우',
	/** He goes by Leo; his papers, ORCID and Scholar carry Chanwoo Song, so both show. */
	nameEn: 'Leo Chanwoo Song',
	/** The English names search engines should tie to him (src/lib/seo.ts). */
	namesEn: ['Chanwoo Song', 'Leo Song'],
	handle: 'ZerOne',
	role: '개발팀장',
	url: 'https://www.zero0ne.dev/',
	github: 'https://github.com/ZeroOneDeveloper',
	/** His ORCID iD: it tells him apart from other researchers of the same name. */
	orcid: '0009-0008-2680-6367',
	photo: portraitUrl,
	company: {
		name: '유니크굿컴퍼니',
		nameEn: 'Uniquegood Company',
		url: 'https://uniquegood.biz'
	},
	realworld: 'https://realworld.to',
	school: {
		name: '강원대학교 원주캠퍼스',
		/** Its names in English, and before Gangneung-Wonju National University joined it. */
		alternateNames: [
			'Kangwon National University Wonju Campus',
			'국립강릉원주대학교',
			'Gangneung-Wonju National University'
		],
		url: 'https://www.kangwon.ac.kr',
		department: '컴퓨터공학과',
		cohort: '25학번'
	},
	highSchool: {
		name: '경희고등학교',
		cohort: '63기',
		url: 'https://www.kyungheeboy.hs.kr/'
	}
} as const;

/** Size and alt text of the portrait, used only when profile.photo is set. */
export const portrait = { width: 900, height: 1200, alt: `${profile.name} 프로필 사진` };

/** The small round photo on the first card (a square crop of the same portrait, hair included). */
export const avatar = {
	src: '/profile/chanwoo-song-avatar.webp',
	width: 320,
	height: 320,
	alt: `${profile.name} 프로필 사진`
};

/**
 * What a search result or a shared link shows: the page's title and description, and the
 * card image (static/og.png, drawn in the site's style with his name, role and portrait).
 */
/** The site's name: his names, Korean and English (the ZerOne handle was dropped on 2026-12-04). */
export const siteName = `${profile.name} ${profile.nameEn}`;

export const meta = {
	title: siteName,
	description:
		'유니크굿컴퍼니 개발팀장 송찬우 Leo Chanwoo Song의 프로젝트와 논문. AI 에이전트 협업 공간 AXIT 개발을 총괄합니다.',
	image: {
		src: '/og.png',
		width: 1200,
		height: 630,
		alt: '송찬우 Leo Chanwoo Song. 유니크굿컴퍼니 개발팀장 · AXIT 개발 총괄. 오른쪽에 프로필 사진, 배경에 옅은 0과 1 무늬.'
	} satisfies Shot
};

/**
 * The blog (/blog): his posts, first published on Medium and kept here on his own site,
 * where search engines and AI assistants read them as his. The posts themselves are data
 * in src/lib/blog/posts/, brought in by scripts/import-medium.mjs.
 */
export const blog = {
	path: '/blog',
	/** In the header, beside the sections of the home page, and as the list's title. */
	label: '블로그',
	name: `${profile.name} 블로그`,
	title: `블로그 · ${profile.name} ${profile.nameEn}`,
	description: `${profile.name} ${profile.nameEn}의 블로그. AI 모델과 AI 에이전트, 개발과 AX를 다룹니다.`
};

/** Where his work lives: under the introduction, and again in the footer. */
export const profileLinks: Link[] = [
	{ label: 'GitHub', href: profile.github },
	{ label: 'ORCID', href: `https://orcid.org/${profile.orcid}` },
	{ label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=9rZcbucAAAAJ' },
	{ label: 'DBpia', href: 'https://www.dbpia.co.kr/author/authorDetail?ancId=5473989' }
];

/**
 * His other pages, not shown as links (a Wikidata item, LinkedIn, ...): search engines read
 * them, with profileLinks, as pages of the same person (src/lib/seo.ts).
 */
export const otherProfiles: string[] = [
	'https://zeroone-dev.medium.com',
	'https://www.linkedin.com/in/chanwoo-song-785727392',
	'https://www.facebook.com/profile.php?id=100010888537979',
	'https://www.threads.com/@zerone.ed'
];

/** The links on the first card, under his name and role. */
export const cardLinks: Link[] = [
	{ label: 'GitHub', href: profile.github },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/chanwoo-song-785727392' },
	{ label: 'Threads', href: 'https://www.threads.com/@zerone.ed' },
	{ label: 'Scholar', href: 'https://scholar.google.com/citations?user=9rZcbucAAAAJ' }
];

/**
 * His Threads account, where he posts AI news every day. Held under the pointer, its card
 * opens these posts as Threads' own embeds: Threads does not let its profile page be shown
 * inside another site, but each post has an embeddable page. The four newest, from
 * threads-recent.json, which the publisher rewrites after each post (zerone-dash
 * scripts/publish-english.mjs).
 */
export const threads = {
	handle: '@zerone.ed',
	href: 'https://www.threads.com/@zerone.ed',
	recent: recentThreads as string[]
};

export const scholarLinks: Link[] = profileLinks.filter((link) =>
	['ORCID', 'Google Scholar', 'DBpia'].includes(link.label)
);

/** The footer adds the company and the platform it runs. */
export const footerLinks: Link[] = [
	...profileLinks,
	{ label: profile.company.name, href: profile.company.url },
	{ label: '리얼월드', href: profile.realworld }
];

// Header navigation, in page order. AXIT is the first row of 작업 (#axit).
export const nav = [
	{ id: 'projects', label: '작업' },
	{ id: 'career', label: '경력' },
	{ id: 'research', label: '연구' },
	{ id: 'news', label: '기사' }
] as const;

/** A numbered section of the page: every one has its nav item. */
export type SectionId = (typeof nav)[number]['id'];

// What he works on. The page names the three titles in one line, at the head of 경력;
// the bodies are kept here but not shown.
export const focusAreas = [
	{
		title: 'AI 에이전트',
		body: 'AI 에이전트와 함께 제품을 만들고, 사람과 에이전트가 한 팀으로 일하는 방식을 다듬습니다.'
	},
	{
		title: '풀스택 개발',
		body: 'Next.js와 FastAPI, Docker까지. 기획부터 배포까지 한 흐름으로 만듭니다.'
	},
	{
		title: '의료 데이터 분석',
		body: '국민건강보험 코호트 데이터로 질환 사이의 위험을 분석하는 연구에 참여합니다.'
	}
] as const;

// The opening: his name, very large, then who he is in three sentences and the profile
// links. The wording is his, approved as it stands: what he leads, what he studies and
// researches, where he started. The first sentence is set a little stronger than the rest.
export const hero = {
	intro: [
		'유니크굿컴퍼니에서 AI 에이전트 협업 공간 AXIT를 만드는 개발팀을 이끌고 있습니다.',
		'강원대학교 원주캠퍼스 컴퓨터공학과에서 공부하며 국민건강보험 코호트 데이터로 질환 사이의 위험을 분석하는 연구에 참여합니다.',
		'2020년 디스코드 봇 팀 UniqueCode를 창업한 것을 시작으로 서비스와 연구를 만들어 왔습니다.'
	]
} as const;

/** What the company does: the context of the company articles in 기사. */
export const companyNote =
	'유니크굿컴퍼니는 피지털 AI 기반의 플레이어블 콘텐츠 플랫폼 ‘리얼월드’를 운영합니다.';

export interface Shot {
	src: string;
	width: number;
	height: number;
	alt: string;
}

// AXIT, the product whose development he leads: the first, featured row of 작업. The
// summary follows its Google Play and App Store listings, and the picture is an official
// store screenshot, its own headline included. The figures are the company's, as
// 경제타임스 reported them, and appear only with that attribution.
export const axit = {
	name: 'AXIT',
	tagline: '사람과 AI가 한 팀으로 일하는 업무 공간',
	/** Its own site. */
	website: { label: 'axit.team', href: 'https://axit.team' } satisfies Link,
	/** The App Store icon (2026.12): a white AX with a purple arrow on black. */
	icon: {
		src: '/work/axit-icon.webp',
		width: 256,
		height: 256,
		alt: 'AXIT 앱 아이콘'
	} satisfies Shot,
	/** A readable crop of the App Store iPhone screenshot (2026.12): a channel asking AXIT for work. */
	chat: {
		src: '/work/axit-chat.webp',
		width: 926,
		height: 1257,
		alt: 'AXIT 채팅 화면. 제품 기획 채널에서 서연이 @AXIT에게 경쟁사 3곳 요금을 조사해 비교표를 만들고 요금 페이지 개선안까지 정리해 달라고 하자, AXIT가 경쟁사 요금표 모으기, 기능과 가격 비교표 만들기, 요금 페이지 개선안 쓰기, 팀에 요약 공유하기의 작업 계획을 세우고 세 번째 단계를 진행하고 있습니다.'
	} satisfies Shot,
	summary:
		'AXIT는 팀 채팅, 워크스페이스, AI 에이전트 실행을 하나로 연결합니다. 채널에서 AXIT를 불러 업무를 요청하면 대화의 맥락을 바탕으로 실행 계획을 세우고 필요한 에이전트와 함께 작업을 진행합니다.',
	/** His part in it, in the wording he confirmed. */
	role: '유니크굿컴퍼니 개발팀장으로 AXIT 개발을 총괄합니다.',
	stores: [
		{
			label: 'Google Play',
			href: 'https://play.google.com/store/apps/details?id=biz.uniquegood.axit'
		},
		{ label: 'App Store', href: 'https://apps.apple.com/kr/app/axit/id6787834708' }
	] satisfies Link[],
	/** First release on the App Store. */
	released: '2026.07.30',
	/** Company-reported figures, never shown without their source. */
	report: {
		label: '회사 발표',
		facts: ['조직 재편 6개월 만에 흑자 전환', '월 운영비 기존 대비 약 1/10'],
		source: {
			outlet: '경제타임스',
			date: '2026.09.30',
			href: 'https://www.ket.kr/news/article.html?no=41104'
		}
	},
	/** The one picture: the store's iPad screenshot of the workspace. */
	shot: {
		src: '/work/axit-ipad-workspace.webp',
		width: 1200,
		height: 1600,
		alt: 'AXIT 앱 스토어 스크린샷. ‘팀의 일을, AI와 함께’ 제목과 ‘채팅 · 워크스페이스 · 에이전트 실행을 하나로’ 부제 아래 iPad 화면이 있습니다. product-roadmap 채널에서 민준이 다음 제품 출시를 위한 체크리스트 요약을 부탁하자 AXIT가 ‘제품 출시 체크리스트’로 답했고, 그 아래 에이전트 실행 로그에는 AXIT의 작업 오케스트레이션, Claude의 요약 및 분석, Codex의 작업 초안 작성이 모두 완료로 표시됩니다. 화면 왼쪽에는 채널별 협업, AI에게 바로 지시, 진행 과정 한눈에 확인이라는 문구가 있습니다.'
	} satisfies Shot
};

/** The picture beside a main project in 작업. */
export type WorkMedia =
	| {
			/** No screenshot of the project is public: how it works, set as text. */
			kind: 'flow';
			caption: string;
			steps: string[];
	  }
	| {
			kind: 'screen';
			image: Shot;
			/** A tighter crop for phones, where the full image would be too small to read. */
			compact?: Shot;
	  }
	| {
			kind: 'print';
			/** Frame templates shown whole, side by side; tone is the colour of the frame. */
			frames: (Shot & { tone: 'light' | 'dark' })[];
	  }
	| {
			kind: 'logo';
			image: Shot;
	  };

export interface Project {
	id: string;
	name: string;
	year: string;
	role: string;
	summary: string;
	/** One short line for its card on the first page. */
	card?: string;
	stack: string;
	links: Link[];
	/** Main projects only; the early ones are a list of text. */
	media?: WorkMedia;
}

export const projects: Project[] = [
	{
		id: 'code01',
		card: '대학 프로그래밍 수업을 위한 온라인 저지.',
		name: 'Code01',
		year: '2025–2026',
		role: '풀스택',
		summary:
			'대학 프로그래밍 수업을 위한 온라인 저지. 조직·문제·퀴즈를 관리하고, Docker 안의 Piston 엔진으로 코드를 자동 채점합니다.',
		stack: 'Next.js · FastAPI · PostgreSQL · Docker',
		links: [
			{ label: 'GitHub', href: 'https://github.com/ZeroOneDeveloper/Code01' },
			{
				label: 'KIIT 2025 논문',
				href: 'https://www.dbpia.co.kr/Journal/articleDetail?nodeId=NODE12545663'
			}
		],
		media: {
			kind: 'flow',
			caption: '채점 흐름',
			steps: ['제출', 'Docker 안의 Piston 채점', '결과 실시간 표시']
		}
	},
	{
		id: 'neulbom',
		card: '학교 커뮤니티 앱',
		name: '늘봄 NeulBom',
		year: '2023–2024',
		role: '팀 리더',
		summary:
			'“당신 손 안의 작은 학교.” 게시판, 급식 달력, 바코드 학생증, 일정과 알림을 담은 학교 커뮤니티 PWA입니다.',
		stack: 'Next.js · FastAPI · MongoDB',
		links: [{ label: 'GitHub', href: 'https://github.com/KH-Programmers/NeulBom_Frontend' }],
		media: {
			kind: 'logo',
			image: {
				src: '/projects/web/neulbom-light.webp',
				width: 960,
				height: 960,
				alt: '늘봄 로고: 흰 바탕 위 분홍색 꽃잎 모양'
			}
		}
	},
	{
		id: 'zerocut',
		card: '네 컷 사진 Python 라이브러리',
		name: 'ZeroCut',
		year: '2025',
		role: '오픈소스',
		summary: '인생네컷 스타일의 네 컷 사진을 만들어 주는 Python 라이브러리. PyPI에 배포했습니다.',
		stack: 'Python · Pillow',
		links: [
			{ label: 'PyPI', href: 'https://pypi.org/project/zerocut/' },
			{ label: 'GitHub', href: 'https://github.com/ZeroOneDeveloper/ZeroCut' }
		],
		media: {
			kind: 'print',
			// The library's own SimpleWhiteFrame and SimpleBlackFrame (zerocut/frames/samples).
			frames: [
				{
					src: '/work/zerocut-frame-white.webp',
					width: 500,
					height: 1400,
					tone: 'light',
					alt: 'ZeroCut의 흰 프레임: 흰 세로 띠에 검은 사진 칸 네 개가 이어지고, 맨 아래에 ‘[ ZEROCUT ] 나의 0을 1로 만드는 순간들’ 문구와 2025.06.14. 날짜가 있습니다.'
				},
				{
					src: '/work/zerocut-frame-black.webp',
					width: 500,
					height: 1400,
					tone: 'dark',
					alt: 'ZeroCut의 검은 프레임: 같은 배치의 검은 세로 띠에 흰 사진 칸 네 개와 같은 문구, 날짜가 있습니다.'
				}
			]
		}
	},
	{
		id: 'ods',
		card: '자원봉사자가 TED 영상을 더빙하는 플랫폼.',
		name: 'ODS',
		year: '2023',
		role: '공동 개발',
		summary:
			'“당신의 목소리가 세상을 바꿀 수 있습니다.” 자원봉사자가 TED 영상을 더빙하는 플랫폼으로, 녹음과 편집을 브라우저에서 처리합니다.',
		stack: 'Next.js · Supabase · wavesurfer.js',
		links: [{ label: 'ods.zero0ne.dev', href: 'https://ods.zero0ne.dev' }],
		media: {
			kind: 'screen',
			image: {
				src: '/work/ods-overview.webp',
				width: 1578,
				height: 985,
				alt: 'ODS 사이트 화면 두 부분. 위는 첫 화면으로, 필기체 ODS 로고 아래 “‘당신의 목소리’가 세상을 바꿀 수 있습니다.” 문구와 파란 시작하기 버튼이 있습니다. 아래는 기능 소개 카드 가운데 손쉽게 공유와 자동 저장 두 장입니다.'
			},
			compact: {
				src: '/work/ods-hero.webp',
				width: 1072,
				height: 370,
				alt: 'ODS 사이트 첫 화면. 필기체 ODS 로고 아래 “‘당신의 목소리’가 세상을 바꿀 수 있습니다.” 문구와 파란 시작하기 버튼이 있습니다.'
			}
		}
	},
	{
		id: 'uniquecode',
		card: '창업 · 대표',
		name: 'UniqueCode',
		year: '2020–2022',
		role: '대표',
		summary:
			'“당신의 디스코드에 유니크한 재미를 더.” 디스코드 봇과 서비스를 만드는 팀을 창업해 이끌었습니다.',
		stack: '팀 운영 · 백엔드',
		links: []
	},
	{
		id: 'uniquebots',
		card: '디스코드 봇 리스트 사이트',
		name: 'UniqueBots',
		year: '2020–2021',
		role: 'UniqueCode',
		summary:
			'한국 디스코드 봇을 소개하고 홍보하는 봇 리스트 사이트. UniqueCode의 서비스로 운영했습니다.',
		stack: 'Next.js · GraphQL · Prisma',
		links: [{ label: 'GitHub', href: 'https://github.com/paring-chan/uniquebots' }]
	},
	{
		id: 'freeai',
		card: '공동 제작',
		name: 'FreeAI',
		year: '2020',
		role: '공동 제작',
		summary: '서버 관리, 음악, 게임, 레벨링, 검색을 한데 담은 다기능 디스코드 봇입니다.',
		stack: 'Discord Bot',
		links: [{ label: 'koreanbots', href: 'https://koreanbots.dev/bots/695899835953578025' }]
	}
];

export function projectById(id: string): Project {
	const found = projects.find((project) => project.id === id);
	if (!found) throw new Error(`Unknown project: ${id}`);
	return found;
}

export interface CareerEntry {
	year: string;
	title: string;
	/** Short facts, shown joined by middle dots. */
	detail: string[];
	current?: boolean;
}

// The career line, newest first: roles, school, publications and milestones.
// Only facts stated elsewhere on this page; the projects themselves live in 작업.
export const career: CareerEntry[] = [
	{
		year: '현재',
		current: true,
		title: `${profile.company.name} ${profile.role} · AXIT\u00a0개발\u00a0총괄`,
		detail: ['리얼월드 운영사']
	},
	{
		year: '2026',
		title: '국제 저널 논문 2편',
		detail: ['Sleep Medicine', 'Clinical Rheumatology', '공동 저자']
	},
	{
		year: '2025',
		title: 'KIIT 2025 학술대회 논문',
		detail: ['Code01 구현', '한국정보기술학회 추계종합학술대회']
	},
	{
		year: '2025',
		title: `${profile.school.name} ${profile.school.department} 입학`,
		detail: [profile.school.cohort]
	},
	{
		year: '2024',
		title: 'KCC 2024 논문 단독 저자',
		detail: [`${profile.highSchool.name} 재학 중`, '한국정보과학회']
	},
	{
		year: '2023–2024',
		title: `${profile.highSchool.name} 탐구`,
		detail: ['감염병', '화학 공정', '수학 교육', '자원 관리']
	},
	{
		year: '2023',
		title: '늘봄 팀 리더 · ODS 공동 개발',
		detail: ['학교 커뮤니티 PWA', 'TED 영상 더빙 플랫폼']
	},
	{
		year: '2020–2022',
		title: 'UniqueCode 창업 · 대표',
		detail: ['디스코드 봇 팀', 'UniqueBots 운영', 'FreeAI 공동 제작']
	}
];

export interface Paper {
	title: string;
	titleEn?: string;
	authors: string[];
	/** Journal or proceedings name. */
	venue: string;
	/** Volume, issue and pages within the venue. */
	locator: string;
	date: string;
	kind: '저널' | '학술대회';
	/** Not shown: the rows carry title, authors and venue only. */
	summary: string;
	/** A short Korean title for the research card. */
	short?: string;
	href: string;
}

/** How his name is printed in author lists, so it can be emphasised. */
export const selfNames = [profile.name, ...profile.namesEn, profile.nameEn];

export const papers: Paper[] = [
	{
		title:
			'Risk of arrhythmia following ankylosing spondylitis, 2012–2023: a nationwide cohort study',
		authors: ['Seung Won Lee', 'Chanwoo Song', 'Minyoung Kim', 'Hohyun Jung', 'Youngoh Bae'],
		short: '강직성 척추염 환자의 부정맥 위험',
		venue: 'Clinical Rheumatology',
		locator: '45(8), 4947–4958',
		date: '2026.08',
		kind: '저널',
		summary:
			'강직성 척추염 환자 3,022명과 대조군 30,220명을 비교해 부정맥 발생률이 약 41% 높고, 60세 미만 여성에서 가장 높다는 것을 보였습니다.',
		href: 'https://doi.org/10.1007/s10067-026-08259-9'
	},
	{
		title:
			'Risk of somatoform and sleep-related disorders in Parkinson’s disease: A nationwide matched cohort study',
		authors: ['Youngoh Bae', 'Chanwoo Song', 'Seoyeon Kim', 'Seung Won Lee', 'Hohyun Jung'],
		short: '파킨슨병 환자의 신체형 장애와 수면 장애',
		venue: 'Sleep Medicine',
		locator: 'vol. 142, 108881',
		date: '2026.06',
		kind: '저널',
		summary:
			'2012–2023년 국민건강보험 데이터로 파킨슨병 환자 3,800명과 대조군 19,000명을 비교해, 수면장애 위험이 약 2.3배 높다는 것을 확인했습니다.',
		href: 'https://doi.org/10.1016/j.sleep.2026.108881'
	},
	{
		title: '도커 기반 온라인 저지 시스템 Code01의 구현',
		authors: ['송찬우', '최상일'],
		venue: '한국정보기술학회 2025 추계종합학술대회 및 대학생논문경진대회',
		locator: 'pp. 1701–1704',
		date: '2025.11',
		kind: '학술대회',
		summary:
			'대학 프로그래밍 수업을 위한 온라인 저지. Docker 컨테이너(Piston)에서 학생 코드를 자동 채점하고 결과를 실시간으로 보여 줍니다. FastAPI · Supabase · Next.js.',
		href: 'https://www.dbpia.co.kr/Journal/articleDetail?nodeId=NODE12545663'
	},
	{
		title: '적분 속도식 일반화 및 반응차수 유도 시스템 구현',
		titleEn:
			'Generalization of Integral Rate Laws and Implementation of a Reaction Order Derivation System',
		authors: ['송찬우'],
		venue: '한국정보과학회 KCC 2024 논문집',
		locator: 'pp. 2484–2486',
		date: '2024.06',
		kind: '학술대회',
		summary:
			'화학의 적분 속도식을 일반화하고, 이를 이용해 반응차수를 유도하는 시스템을 구현했습니다. 경희고등학교 재학 중 단독 저자로 발표했습니다.',
		href: 'https://www.dbpia.co.kr/Journal/articleDetail?nodeId=NODE11862579'
	}
];

const doiPrefix = 'https://doi.org/';

/** The DOI of a paper link, if it is one. */
export function doiOf(href: string): string | undefined {
	return href.startsWith(doiPrefix) ? href.slice(doiPrefix.length) : undefined;
}

/** Short label for a paper link: DOI, or the index it lives in. */
export function paperLinkLabel(href: string): string {
	return doiOf(href) ? 'DOI' : 'DBpia';
}

/** The figure drawn for an exploration (src/lib/components/figures/). */
export type ExplorationFigure = 'sir' | 'rate-laws' | 'graph' | 'blockchain';

export interface Exploration {
	title: string;
	/** Not shown: the figure shows the work, not what it was for. */
	purpose: string;
	year: string;
	/** Not shown, like stack: the figure draws what this describes, and nothing more. */
	summary: string;
	stack: string;
	figure: ExplorationFigure;
	links: Link[];
}

// High-school research, each drawn as a figure of what it worked on.
export const explorations: Exploration[] = [
	{
		title: 'SIR Model',
		purpose: '세상을 지키기 위해',
		year: '2023 · 고2 수학Ⅱ',
		summary:
			'출생률과 사망률을 더한 SIR 모델로 감염병 확산을 시뮬레이션하고, 매개변수를 넣으면 그래프로 보여 주는 웹 UI를 만들었습니다.',
		stack: 'Python · Gradio · pandas',
		figure: 'sir',
		links: [{ label: 'GitHub', href: 'https://github.com/ZeroOneDeveloper/SIR_Model' }]
	},
	{
		title: 'Integral Velocity Equation',
		purpose: '효율적인 화학 공정을 위해',
		year: '2024 · 고3 화학Ⅱ',
		summary:
			'변수분리로 0차·1차·n차 반응의 적분 속도식을 유도하고, 선형 회귀의 R²로 반응차수를 찾습니다. KCC 2024에서 논문으로 발표했습니다.',
		stack: 'Python · NumPy · scikit-learn',
		figure: 'rate-laws',
		links: [
			{ label: 'GitHub', href: 'https://github.com/ZeroOneDeveloper/IntegralVelocityEquation' },
			{ label: '논문', href: 'https://www.dbpia.co.kr/Journal/articleDetail?nodeId=NODE11862579' }
		]
	},
	{
		title: 'Graph Visualization',
		purpose: '수학이 어려운 학생들을 위해',
		year: '2024 · 고3 미적분',
		summary:
			'LaTeX로 입력한 함수의 정의역, 대칭성, 극값과 변곡점을 1·2계도함수로 분석해 그래프로 그려 줍니다.',
		stack: 'Python · SymPy · matplotlib',
		figure: 'graph',
		links: [
			{ label: 'GitHub', href: 'https://github.com/ZeroOneDeveloper/DesignOfGraphVisualization' }
		]
	},
	{
		title: 'Blockchain',
		purpose: '우리의 자원을 지키기 위해',
		year: '2024 · 고3',
		summary:
			'제품 이력을 블록체인에 기록하는 ‘제품표시이력제’. RSA로 서명한 거래를 작업증명 블록으로 묶습니다.',
		stack: 'Next.js · TypeScript · MongoDB',
		figure: 'blockchain',
		links: [
			{ label: 'GitHub', href: 'https://github.com/ZeroOneDeveloper/ProductDisplayHistorySystem' },
			{ label: '데모', href: 'https://blockchain-omega-eight.vercel.app' }
		]
	}
];

export interface Article {
	headline: string;
	outlet: string;
	date: string;
	/** Shown for the articles that name him; company articles show the headline only. */
	summary: string;
	/** Not shown in the current design. */
	tag: '발표' | 'AI' | '파트너십' | '제품' | '글로벌';
	href: string;
	/** A line he is quoted saying in the article. */
	quote?: { text: string; speaker: string };
	/** What it is about, in a few words, for the press card. */
	card?: string;
	/** The article's own picture, with whom the article credits for it. */
	photo?: Shot & { credit: string };
}

// The two articles that name him, newest first.
export const namedArticles: Article[] = [
	{
		headline: '유쾌한반란ㆍ유니크굿컴퍼니, 제27회 소셜임팩트포럼 ‘나노벤처’ 북토크 성료',
		outlet: 'AP신문',
		date: '2026.10.08',
		summary:
			'『나노벤처』 북토크에서 합류 직후 AI 에이전트를 활용해 8년 동안 앱으로 운영된 게임 서비스의 웹 버전을 사흘 만에 개발한 경험을 발표했습니다.',
		tag: '발표',
		card: '『나노벤처』 북토크 발표',
		photo: {
			src: '/press/booktalk-2026-10-07.webp',
			width: 600,
			height: 399,
			alt: '『나노벤처』 북토크 현장. 무대 위 세 사람이 이야기하고 객석에 청중이 앉아 있습니다.',
			credit: '유쾌한반란'
		},
		href: 'https://www.apnews.kr/news/articleView.html?idxno=3051891',
		quote: {
			text: '처음엔 ‘어떡하지’보다 ‘해볼 만하다’는 생각이 먼저 들었다. 제가 잘해서라기보다 회사가 쌓아온 기술과 인프라가 있었기에 가능했다.',
			speaker: profile.name
		}
	},
	{
		headline: '유쾌한반란·유니크굿, 10월 7일 ‘나노벤처’ 북토크',
		outlet: '경제타임스',
		date: '2026.09.30',
		summary:
			'AI 에이전트 조직 시스템 ‘AXIT’ 도입 과정에서의 시행착오와 업무 방식의 변화를 전할 발표자로 소개됐습니다.',
		tag: '발표',
		card: 'AXIT 도입 과정을 전할 발표자로 소개',
		photo: {
			src: '/press/nanoventure-booktalk-poster.webp',
			width: 765,
			height: 495,
			alt: '『나노벤처』 북토크 포스터: Nano Team, Giant Impact. 58명에서 7명으로, AI로 다시 세운 회사의 이야기.',
			credit: '경제타임스'
		},
		href: 'https://www.ket.kr/news/article.html?no=41104'
	}
];

// Recent coverage of Uniquegood and Realworld, newest first.
export const articles: Article[] = [
	{
		headline: 'AI와 오목 두고 휴머노이드 체험…23∼24일 서울숲서 AI 축제',
		outlet: '파이낸셜뉴스',
		date: '2026.10.08',
		summary:
			'서울시평생교육진흥원의 ‘AI 평생학습 러닝 그라운드’에서 리얼월드 성수와 협업한 미션형 AI 학습 체험 ‘AI 배움의 숲: 미래인재 시크릿 코드’를 운영합니다.',
		tag: '파트너십',
		href: 'https://www.fnnews.com/news/202610080601109381'
	},
	{
		headline: '산업단지 인공지능 대전환 관심 ‘후끈’…산단공, 제조AI 청사진 제시',
		outlet: '머니투데이',
		date: '2026.09.17',
		summary:
			'이은영 대표가 ‘산업단지 M.AX 혁신 서밋’에서 ‘1명이 1만 명의 AI 동료를 이끄는 시대’를 주제로, 소수 인력이 다수의 AI와 일하는 조직 운영 사례를 발표했습니다.',
		tag: 'AI',
		href: 'https://www.mt.co.kr/economy/2026/09/17/2026091710315156116'
	},
	{
		headline: '송인혁 유니크굿컴퍼니 대표가 설계하는 피지털 상호작용의 미래',
		outlet: '벤처스퀘어',
		date: '2026.01.18',
		summary:
			'AI가 검증된 콘텐츠 원형을 제안하고 사람이 맥락을 더하는 ‘Real World AI Studio’로, 콘텐츠 제작 기간을 수일에서 수분으로 줄였다고 소개했습니다.',
		tag: '제품',
		href: 'https://www.venturesquare.net/1031902'
	},
	{
		headline: '유니크굿컴퍼니, 두바이 ScaleX 100대 글로벌 테크 스케일업 기업 선정',
		outlet: '벤처스퀘어',
		date: '2025.09.24',
		summary:
			'두바이 Expand North Star의 ScaleX 100에 선정됐습니다. AI 기반 체험 콘텐츠 플랫폼 리얼월드의 경쟁력이 선정 이유로 꼽혔습니다.',
		tag: '글로벌',
		href: 'https://www.venturesquare.net/1006251/'
	},
	{
		headline: '리얼월드 AI 베타 공개…코딩 없이 AI로 인터랙티브 콘텐츠 만든다',
		outlet: '데일리시큐',
		date: '2025.09.08',
		summary:
			'테마와 분위기만 정하면 스토리 초안, 이미지, 배경음악을 수 분 안에 생성하는 저작도구 ‘리얼월드 스튜디오’ 베타를 공개했습니다.',
		tag: 'AI',
		href: 'https://www.dailysecu.com/news/articleView.html?idxno=200158'
	},
	{
		headline: '유니크굿컴퍼니, 싱가포르에 조인트벤처 설립',
		outlet: '벤처스퀘어',
		date: '2025.02.26',
		summary:
			'싱가포르 DAS Universe와 합작법인을 세워, 싱가포르·말레이시아에서 디지털 스토리텔링과 물리 공간을 결합한 몰입형 테마파크를 추진합니다.',
		tag: '글로벌',
		href: 'https://www.venturesquare.net/959056/'
	}
];
