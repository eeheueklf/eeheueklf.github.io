// /about 계열 페이지가 함께 쓰는 내용. 문장·수치는 여기 한 곳에만 둔다.
import styles from './_content.module.css';

export const TAGLINE = '누적 방문자 3.8만 명 규모의 게임 유틸리티 사이트를 Next.js로 혼자 기획·개발·운영하는 프론트엔드 개발자입니다. 결과가 맞아 보여도 측정하고 검증해 숨은 원인을 찾고 고친 뒤 같은 지표로 다시 잽니다. 계산기 추천 오류를 1,000건 검증으로 찾아 ILP로 바꿨고, 무료 한도 초과로 멈춘 서비스의 원인을 추적해 요청을 87% 줄였습니다.';

function Ref({ href }) {
  return (
    <span className={styles.ref}>
      {' · '}
      <a className={styles.refLink} href={href} target="_blank" rel="noopener noreferrer">관련 글 ↗</a>
    </span>
  );
}

// 기술 스택: 갈래 → 기술 목록
export const SKILLS = [
  { label: 'Frontend', items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Styled-components', 'TanStack Query'] },
  { label: 'Backend & Auth', items: ['Supabase (PostgreSQL, Auth, Storage)', 'Discord OAuth 2.0', 'NextAuth(Google)', 'JWT'] },
  { label: 'Infra', items: ['Vercel', 'Cloudflare R2·CDN'] },
  { label: 'Tools', items: ['Jest', 'Vercel Analytics', 'Amplitude', 'Figma', 'Git', 'Notion'] },
];

export const PROJECTS = [
  {
    id: 'ddingtown',
    name: '띵타운',
    image: { src: '/img/resume/ddingtown-calculator.webp', alt: '띵타운 제작 계산기 화면' },
    sub: '띵타이쿤(게임) 유틸리티 사이트 · 개인 프로젝트 (기획/개발/운영) · 2026.05 - 운영 중',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Vercel', 'Cloudflare R2·CDN', 'Discord OAuth 2.0', 'Jest'],
    desc: '마인크래프트 서버 띵타이쿤 플레이어를 위한 계산기·시세 팬사이트입니다. 혼자 기획·개발·운영하며, 5개월간 누적 방문자 3.8만 명, 최고 DAU 778명, 누적 가입자 1,462명을 기록했습니다.',
    // Portfolio 상세에는 이 문단들이 나온다(없으면 desc 한 문단)
    descLong: [
      '마인크래프트 서버 띵타이쿤의 제작 계산기, 시세, 스킬트리, 수익 영수증 등을 제공하는 팬사이트입니다. Amplitude 기준 2026년 6월 28일부터 5개월간 누적 방문자 3.8만 명, 최고 DAU 778명, 누적 가입자 1,462명을 기록했습니다. 유저가 직접 올린 시세 제보가 375건 쌓였고, 직업 활동의 수익을 보여 주는 영수증은 유저들이 디스코드 일지에 매일 올렸습니다. 메시지로 피드백을 주고받으며 35건 이상을 기능에 반영했습니다. 띵타운은 다른 개발자가 만든 시세 API를 받아 쓰고, 띵타운의 공개 시세는 모드 개발자가 가져가 쓰는 등 다른 개발자들과도 교류했습니다.',
      '1인 프로젝트로, 기획부터 UI 디자인, DB 설계, 개발, 배포·운영, 유저 문의 응대까지 모두 혼자 맡고 있습니다.',
    ],
    items: [
      <>연립방정식 해를 내림·보정하던 휴리스틱에 2개 단위 제작·재료 공유 규칙을 예외 처리로 추가하면서 보유 재료를 넘는 조합까지 추천하게 되어, 규칙을 제약 조건으로 둔 정수계획법(ILP) 모델로 교체. <b>무작위 입력 1,000건에서 완전탐색 최적값 일치율 11.2% → 100%</b></>,
      'Jest 회귀 테스트로 ILP 최적값이 완전탐색과 같은지, 해가 모든 제약 조건을 만족하는지 확인하고 PR마다 CI에서 자동 실행',
      <>Vercel 무료 한도 초과로 서비스가 멈추자 Observability로 정적 이미지 요청이 원인임을 확인한 뒤 이미지를 Cloudflare R2·CDN으로 옮겨 Edge Request를 <b>월 300만 건에서 약 39만 건으로 87% 줄이고</b> 무료 플랜으로 운영<Ref href="https://eeheueklf.github.io/blog/vercel-next-image" /></>,
      <>게임 속 달성 기록 인증의 신청 내역 승인 단계를 만들고 Supabase RLS로 신청은 본인 기록만, 승인·반려는 관리자만 할 수 있게 권한을 나누고 <b>5월부터 누적 493건 처리</b></>,
      '스킬트리 저장 요청에 1500ms debounce를 적용해 연속 입력을 한 번의 저장으로 묶고 저장 대기 중 페이지를 떠날 때는 keepalive 요청으로 마지막 변경 사항을 전송해 유실 방지',
      '홈의 Quick Access 패널은 즐겨찾기 → 최근 방문 → 주력 직업별 기본값 순으로 슬롯을 채워 내비게이션 없이 자기 직업의 계산기로 바로 이동하도록 구현',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/ddingtown-showcase' },
      { label: 'Demo ↗', href: 'https://ddingtown.vercel.app/' },
    ],
  },
  {
    id: 'noiton',
    name: 'Noiton',
    image: { src: '/img/resume/noiton-home.webp', alt: 'Noiton 메인 화면' },
    sub: '노션 템플릿 공유 서비스 · 개인 프로젝트 (기획/개발) · 2026.01 - 2026.03 (2026.12 성능 개선)',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'NextAuth', 'TanStack Query'],
    desc: '노션 템플릿을 공유하고 카테고리별로 찾아보는 서비스입니다.',
    descLong: ['노션 템플릿을 공유하고 카테고리별로 찾아보는 서비스입니다. 1인 프로젝트입니다.'],
    items: [
      <>LCP 전 전송량의 76%(884KB)를 차지하던 preload 폰트 3개를 시스템 폰트와 SVG 로고로 교체해 <b>LCP를 모바일 6.6s → 1.7s, 데스크톱 1.2s → 0.4s로 단축</b><Ref href="https://eeheueklf.github.io/docs/dev/noiton-lcp" /></>,
      <>카테고리 페이지가 검색엔진에 개별 페이지로 색인되도록 <code>?category=</code> 쿼리스트링을 <code>/templates/a/b/c</code> 다단계 경로로 전환하고 목록과 브레드크럼은 서버 컴포넌트로 렌더링해 초기 HTML에 포함</>,
      '카드마다 보내던 좋아요 조회 요청을 id 목록 1회 조회로 통합하고 좋아요 토글은 TanStack Query 낙관적 업데이트로 클릭 즉시 반영한 뒤 실패하면 롤백',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/noiton' },
      { label: 'Demo ↗', href: 'https://noitoner.vercel.app/' },
    ],
  },
  {
    id: 'tyle',
    name: 'TYLE',
    image: { src: '/img/resume/tyle-typing.webp', alt: 'TYLE 타자 연습 화면' },
    sub: '한국어 타자 연습 플랫폼 · 2인 팀 프로젝트 (Frontend) · 2025.08 - 2025.10 (2026.03 개선)',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Styled-components', 'Hangul.js', 'Web Audio API', 'Jest'],
    desc: '타수와 정확도를 실시간으로 측정해 보여 주는 한국어 타자 연습 서비스입니다.',
    items: [
      <>마운트 후에야 키가 그려져 높이가 바뀌던 키보드 영역을 같은 높이의 Skeleton으로 먼저 확보해 <b>CLS를 0.137에서 0으로 낮춤</b>(Lighthouse)</>,
      <>빠르게 칠 때 <code>{'<audio>'}</code> 태그로는 소리가 밀리던 문제를 <code>AudioBuffer</code>에 효과음을 미리 디코딩해 키 입력마다 새로 재생하는 방식으로 해결</>,
      <>정확도·타수 계산을 순수 함수로 분리하고 겹받침·쌍자음·0으로 나누기 케이스를 포함한 Jest 테스트를 작성해 <b>계산 모듈 라인 커버리지 100% 달성</b></>,
      <>타이머가 100ms마다 갱신될 때 전체 문장의 자모 분리도 매번 다시 실행되어 <code>useMemo</code>로 입력이나 문장이 바뀔 때만 계산하도록 변경</>,
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/typinggame' },
      { label: 'Demo ↗', href: 'https://tyletype.vercel.app/' },
    ],
  },
  // 아래 두 팀 프로젝트는 소개 문단(desc)·포트폴리오 상세 없이 스택과 항목만 보인다
  {
    id: 'donggae',
    name: 'Donggae',
    sub: '동국대 개발자 팀 모집 커뮤니티 · 5인 팀 프로젝트 (Frontend) · 2023.11 - 2023.12',
    stack: ['React 18', 'react-router', 'axios', 'CSS Modules'],
    items: [
      '모집글 작성·조회·수정·삭제와 헤더 검색창·멀티셀렉트 필터 구현',
      '필요한 API 18개를 이슈로 정리해 백엔드와 명세를 맞추고 프론트 작업을 PR 24개로 반영',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/juhno1023/Donggae' },
    ],
  },
  {
    id: 'graduation',
    name: '졸업할 수 있을까?',
    sub: '졸업요건 판정 서비스 · 6인 팀 프로젝트 (Frontend) · 2023.03 - 2023.06',
    stack: ['Python', 'z3', 'React'],
    items: [
      'Python·z3 제약 조건으로 졸업요건 판정 로직을 구현하고 연도별 졸업요건·학수번호 데이터 정리',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/CSID-DGU/2023-1-OSSP1-1921-5' },
    ],
  },
];

// AI 개발 자동화: Project 와 같은 모양(이름·부제·스택·항목·링크). 이미지·소개 문단(desc)은 없다
export const AI_AUTOMATION = [
  {
    id: 'ddingtown-ops',
    name: '띵타운 운영 자동화',
    sub: '띵타운 인증 승인·홈 배너 운영 절차',
    stack: ['Claude Code', 'Figma 플러그인'],
    items: [
      '디스코드 인증 신청 정리·중복 판정은 Claude Code 스킬로, 홈 배너 생성은 Figma 플러그인으로 만들고 매일 배너 교체를 예약 실행으로 묶어 운영 절차 자동화',
      '이 절차로 최근 인증 40건을 처리하고 홈 배너 32개 제작',
    ],
    links: [],
  },
  {
    id: 'mars',
    name: 'MARS',
    sub: '항상 화면 위에 떠 있는 내 전용 할 일·일기·플래너 위젯 · 개인 프로젝트',
    stack: ['Electron', 'React', 'TypeScript', 'electron-updater'],
    items: [
      <>Claude Code 대화 기록에서 사람이 보낸 글만 골라 작업 구간으로 묶고 로컬 <code>claude -p</code>로 이름을 붙여 플래너 시간 블록으로 제안, 날짜별 토큰 사용량은 달력에 표시</>,
      '매일 직접 쓰며 불편한 점을 고쳐 4개월간 꾸준히 배포',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/MARS' },
    ],
  },
];

export const EDUCATION = [
  { content: <><b>동국대학교</b> 컴퓨터정보통신공학부 컴퓨터공학전공 학사</>, date: '2021.03 - 2026.03' },
];

export const ACTIVITIES = [
  { content: <><b>동국대학교 여름 종합설계 결과 발표회 최우수상</b> (3인), 인테리어 이미지 생성 웹 서비스에서 비전 모델을 CLIP → SigLIP으로 교체하고 Python으로 파인튜닝</>, date: '2025.06' },
  { content: <><b>CAPS</b> 동국대학교 중앙 프로그래밍 동아리, 임원진 → 회장</>, date: '2021.09 - 2022.06' },
  { content: '아두이노 활용 코딩 교육 활동 (총 57시간), 시립서울청소년센터', date: '2022.06 - 2022.08' },
  { content: <>동국대학교 어드벤처디자인경진대회 <b>장려상</b>, 아두이노 기반 스마트 창문 제어 시스템 구현</>, date: '2021.12' },
];


// 포트폴리오(프로젝트 상세). 프로젝트 → 주제 절 → 굵은 글머리와 풀어 쓴 문단.
// 링크·기간·기술·소개 문단은 위 PROJECTS 의 것을 그대로 쓴다.
// page 는 인쇄(PDF)에서의 쪽 번호로 목차에 찍힌다. 글이 바뀌어 쪽이 밀리면 PDF 로 확인해 고친다.
export const PORTFOLIO = [
  {
    projectId: 'ddingtown',
    kind: '개인 프로젝트',
    page: 5,
    // 프로젝트 제목 바로 아래, 칸 폭에 꽉 차게 놓는 대표 화면
    screens: { src: '/img/resume/ddingtown-screens.webp', width: 2000, height: 607, alt: '띵타운 화면: 홈, 회석액 계산기, 각인석 시세' },
    topics: [
      {
        id: 'case-01',
        title: '제작 계산기 최적해 보장: 최적값 일치율 11.2% → 100%',
        tech: ['정수계획법(ILP)', 'javascript-lp-solver', 'Jest'],
        page: 5,
        refs: [{ label: '모델·벤치마크 코드 ↗', href: 'https://github.com/eeheueklf/ddingtown-showcase/tree/main/ilp' }],
        content: [
          { type: 'figures', images: [{ src: '/img/resume/ddingtown-calculator.webp', width: 1200, height: 744, caption: '띵타운 제작 계산기 화면' }] },
          {
            type: 'point',
            head: '기존 계산 방식의 오류 확인',
            body: <>연금 계산기는 가진 어패류로 어떤 완성품을 몇 개 만들어야 수익이 가장 큰지 알려 줍니다. 완성품 하나를 만들려면 세 번의 변환 단계를 거쳐야 하고 완성품이 16종이라, 비싼 것부터 만드는 식으로는 최적의 답이 나오지 않습니다. 기존에는 연립방정식의 해를 내림한 뒤 2개 단위로 보정했는데, 게임 규칙(2개 단위 제작, 재료 공유)을 예외 처리로 덧붙일수록 오류가 늘고 가진 재료보다 많이 쓰는 조합까지 추천했습니다. 무작위 입력 1,000건으로 확인해 보니 <b>8.9%가 실행할 수 없는 계획</b>이었고, 최적값과 일치한 경우는 11.2%뿐이었습니다.</>,
          },
          {
            type: 'point',
            head: '완전탐색 대신 정수계획법(ILP)을 고른 이유',
            body: <>정답을 보장하는 완전탐색은 실제 상위 10% 유저의 중간재 보유량의 10%만 넣어도 19.5초, 25%에서는 293초가 걸려, 값을 바꿀 때마다 결과를 보여 줘야 하는 화면에는 쓸 수 없었습니다. 그래서 2개 단위 제작, 재료 공유처럼 정수로만 성립하는 게임 규칙을 제약으로 그대로 표현하면서 빠르게 풀 수 있는 정수계획법(ILP)을 골랐고, 브라우저에서 바로 돌릴 수 있는 javascript-lp-solver를 썼습니다. 완전탐색은 정답 검증용으로만 남겼습니다.</>,
          },
          {
            type: 'point',
            head: 'ILP 모델',
            body: <>레시피별 제작 횟수를 변수로 두고 완성품 판매 수익의 합을 최대화합니다. 중간재는 만든 양과 보유 재고 안에서만 쓰고, 어패류는 가진 것보다 많이 쓰지 않도록 제약을 걸었습니다.</>,
          },
          {
            type: 'point',
            head: '변수 완화와 안전장치',
            body: <>모든 변수를 정수로 묶으면 탐색이 무거워져, 부재료 비용이 없을 때는 완성품만 정수로 두고 중간재는 연속 변수로 완화했습니다. 중간재 값은 올림해 실제 제작 횟수로 바꾸는데, 올림한 계획이 항상 실행 가능하다는 보장은 모델 안에 없습니다. 그래서 솔버가 낸 답을 <code>simulatePlan</code>으로 다시 검증하고, 실행할 수 없는 계획이면 빈 계획으로 대체합니다. 값을 바꿀 때마다 바로 결과를 보여 줘야 해서 솔버 시간 제한은 250ms로 잡았습니다.</>,
          },
          {
            type: 'point',
            head: '완전탐색과 Jest 테스트로 검증',
            table: {
              head: ['무작위 입력 1,000건 (seed 고정, 부재료 0원, 절반은 중간재 보유)', '기존 방식', 'ILP'],
              rows: [
                ['실행할 수 없는 계획', '89건 (8.9%)', '0건'],
                ['완전탐색 최적값과 일치', '112건 (11.2%)', <b>1,000건 (100%)</b>],
                ['계산 시간', '—', '평균 0.6ms, 최대 31ms (250ms 제한이 걸린 실제 앱 경로)'],
              ],
            },
            body: <>측정은 Node 22, Ryzen 5 5600G 데스크톱에서 했습니다. 부재료 비용이 있는 설정 1,000건도 완전탐색과 모두 일치했고, 실제 상위 10% 유저의 중간재 보유량을 그대로 넣어도 ILP는 최대 1.16ms 안에 계산했습니다. Jest 테스트는 무작위 입력 500건과 실제 앱의 250ms 시간 제한 경로를 PR마다 CI에서 확인합니다.</>,
          },
        ],
      },
      {
        id: 'case-02',
        title: 'Vercel 과금 요청 87% 절감',
        tech: ['Vercel Observability', 'Cloudflare R2·CDN'],
        page: 6,
        refs: [{ label: '관련 글 ↗', href: 'https://eeheueklf.github.io/blog/vercel-next-image' }],
        content: [
          {
            type: 'point',
            head: '무료 한도 초과로 서비스 일시 정지',
            body: <>띵타운은 Vercel로 배포해 운영합니다. Edge Request가 월 300만 건으로 Vercel 무료 한도(월 100만 건)를 넘겨 서비스가 일시 정지됐습니다. 당시 DAU가 300~400명인 사이트에서 나올 수치가 아니라고 보고 원인을 찾았습니다.</>,
          },
          {
            type: 'point',
            head: '1차 대응: 크롤러 수집 거부·prefetch 정리',
            body: <>가장 먼저 의심한 것은 크롤러였습니다. <code>robots.ts</code>가 <code>/auth/</code>만 막고 있어 GPTBot, ClaudeBot, Bytespider 등 AI·상용 크롤러 16종에 수집 거부를 추가했습니다. 또 <code>next/link</code>가 이동하지 않은 페이지까지 미리 불러오는 것을 막으려고 상단 메뉴의 링크에 <code>{'prefetch={false}'}</code>를 적용했습니다.</>,
          },
          {
            type: 'point',
            head: '남은 원인: Vercel이 직접 내보내던 정적 이미지',
            body: <>1차 대응 뒤에도 남은 원인은 Vercel이 직접 내보내던 정적 이미지 파일 요청이었고, Vercel Observability로 확인했습니다. Vercel에서는 페이지뿐 아니라 이미지 파일 하나하나에 대한 요청도 Edge Request로 집계됩니다. 띵타운은 이미지를 <code>public/img</code>에 넣어 두고 Vercel이 직접 내보내고 있어, 페이지 하나를 열 때마다 이미지 각각이 요청을 만들었습니다. 처음에는 <code>next/image</code>의 이미지 최적화를 원인으로 의심했지만, 다시 확인해 보니 <code>images.unoptimized: true</code>로 최적화는 처음부터 꺼져 있었습니다. 이미지를 Cloudflare R2에 올려 Cloudflare CDN에서 제공했습니다. 띵타운 규모에서는 무료로 쓸 수 있어 R2를 골랐습니다.</>,
          },
          {
            type: 'figures',
            images: [
              { src: '/img/resume/ddingtown-edge-requests-before.webp', width: 1183, height: 1004, caption: '이전 전 · Edge Requests 3,011,401건 (약 7월 19일 ~ 8월 18일 결제 주기)' },
              { src: '/img/resume/ddingtown-edge-requests-after.webp', width: 1337, height: 1029, caption: '이전 후 · CDN Requests 392,196건 (11월 7일 ~ 12월 7일 결제 주기). 그 사이 Vercel 화면에서 지표 이름이 바뀌었습니다.' },
            ],
          },
          {
            type: 'point',
            head: '결과',
            body: <>Vercel 과금 요청을 <b>월 3,011,401건에서 392,196건으로 87% 줄였습니다.</b> 같은 기간 Amplitude 활성 사용자는 약 7,190명에서 약 6,220명으로 약 13.5% 줄었지만, 사용자 1명당 요청은 약 419건에서 약 63건으로 약 85% 줄어, 사용자 수가 줄어서가 아니라 1차 대응과 이미지를 Cloudflare R2·CDN으로 옮긴 효과로 요청이 줄었음을 확인했습니다. 7월에 Pro를 한 번 결제했고, 8월 대응 이후로는 무료 플랜으로 운영하고 있습니다.</>,
          },
        ],
      },
    ],
  },
  {
    projectId: 'noiton',
    kind: '개인 프로젝트',
    page: 8,
    topics: [
      {
        id: 'case-03',
        title: '모바일 LCP 6.6s → 1.7s',
        tech: ['Lighthouse', 'next/font'],
        page: 8,
        refs: [
          { label: '관련 글 ↗', href: 'https://eeheueklf.github.io/docs/dev/noiton-lcp' },
          { label: '측정 기록 ↗', href: 'https://github.com/eeheueklf/noiton/blob/main/docs/perf/README.md' },
        ],
        content: [
          { type: 'figures', images: [{ src: '/img/resume/noiton-home.webp', width: 1200, height: 744, caption: 'Noiton 메인 화면' }] },
          {
            type: 'point',
            head: '썸네일 priority 조정은 측정 편차 안의 개선',
            body: <>1차 최적화(카드 순서에 따른 priority, 반응형 이미지, ttf→woff2) 뒤에도 배포 사이트의 모바일 LCP는 6.6s(Lighthouse 5회 중앙값)로 Good 기준(2.5s)과 거리가 멀었습니다. 먼저 섹션마다 걸어 둔 썸네일 이미지의 <code>priority</code>를 LCP 요소(첫 섹션의 1·2번째 썸네일)에만 남기고, 전후를 Lighthouse로 각 5회씩 측정했습니다. 차이는 모바일 −6ms, 데스크톱 −17ms였습니다. 같은 코드를 여러 번 재도 모바일이 6.1~8.3s로 흔들리는 수준이어서, 개선 폭이 측정 편차 안이라고 보고 원인을 다시 분석했습니다.</>,
          },
          {
            type: 'point',
            head: '원인: 받아야 할 총량의 76%를 차지한 폰트',
            body: <>리포트의 네트워크 요청을 다시 보니, <code>next/font/local</code>로 불러오던 폰트 3개(884KB)가 기본값 <code>preload: true</code> 때문에 High 우선순위로 먼저 받아지고 있었습니다. LCP 전까지 받는 전송량 1,165KB의 76%입니다. 반면 LCP 요소인 썸네일은 약 18KB에 Low 우선순위라, Lighthouse 모바일이 가정하는 약 1.5Mbps 네트워크에서는 폰트를 다 받을 때까지 뒤로 밀렸습니다. 썸네일의 <code>priority</code>를 바꿔도 대역폭을 폰트가 먼저 쓰고 있어 효과가 없었고, FCP는 1초대인데 LCP만 늦던 이유도 이것이었습니다.</>,
          },
          {
            type: 'point',
            head: '시스템 폰트와 SVG 로고로 교체',
            body: <>본문은 다운로드가 필요 없는 시스템 폰트로, 로고는 SVG로 바꿔 커스텀 폰트를 아예 받지 않게 했습니다. 본문 폰트의 개성은 포기했지만 로고 모양은 SVG로 유지했습니다. 단계별 효과는 로컬 프로덕션 서버(<code>next start</code>)에서 같은 조건(Lighthouse 13.6.0, 모바일 기본 프리셋: RTT 150ms·1.47Mbps·CPU 4배, 5회 중앙값)으로 비교했습니다. 이 측정에서 모바일 LCP가 7.6s에서 3.2s로 줄어, 단계별 개선 중 가장 큰 폭이었습니다. 이후 중복 Provider 제거, Supabase 클라이언트 지연 로드, LCP 이미지 fetchPriority=high도 적용했습니다. <b>배포 사이트 LCP는 모바일 6.6s에서 1.7s로, 데스크톱 1.2s에서 0.4s로 줄었습니다.</b></>,
          },
        ],
      },
    ],
  },
];
