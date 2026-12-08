// /about 계열 페이지가 함께 쓰는 내용. 문장·수치는 여기 한 곳에만 둔다.
import styles from './_content.module.css';

export const TAGLINE = '일 평균 방문자 400명 규모의 게임 유틸리티 사이트를 Next.js로 혼자 기획·개발·운영하는 프론트엔드 개발자입니다. 결과가 맞아 보여도 측정하고 검증해 숨은 원인을 찾고, 고친 뒤 같은 지표로 다시 잽니다.';

function Ref({ href }) {
  return (
    <span className={styles.ref}>
      {' · '}
      <a className={styles.refLink} href={href} target="_blank" rel="noopener noreferrer">관련 글 ↗</a>
      {/* /about(종이 모양 화면)에서만 보이는 주소 */}
      <span className={styles.refUrl}> {href.replace(/^https?:\/\//, '')}</span>
    </span>
  );
}

export const PROJECTS = [
  {
    id: 'ddingtown',
    name: '띵타운',
    image: { src: '/img/resume/ddingtown-calculator.webp', alt: '띵타운 제작 계산기 화면' },
    sub: '띵타이쿤(게임) 유틸리티·커뮤니티 사이트 · 개인 프로젝트 (기획/개발/운영) · 2026.05 - 운영 중',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Vercel', 'Cloudflare R2·CDN', 'Discord OAuth 2.0', 'Jest'],
    desc: '띵타이쿤 플레이어를 위한 계산기·커뮤니티 사이트입니다. 기획부터 개발, 운영까지 혼자 맡고 있으며, 일 평균 400명이 방문하고 유저 피드백 35건 이상을 기능에 반영했습니다.',
    items: [
      <>소수 해를 반올림하던 계산기를 게임 규칙을 제약 조건으로 넣은 정수계획법(ILP) 모델로 교체해 <b>최적해 비율 11%에서 100% 달성</b> (유저 기본 설정, 무작위 입력 1,000건)</>,
      '평균 1ms에 계산하며, 완전탐색을 따로 구현해 1,000건 모두 결과가 같음을 검증. Jest 테스트로 고정 입력과 무작위 500건을 계속 확인',
      <>Vercel 무료 한도를 넘겨 서비스가 멈춘 원인이 정적 이미지 요청임을 Vercel Observability로 찾아 Cloudflare R2·CDN으로 이전, Edge Request를 <b>월 300만 건에서 약 39만 건으로 약 87% 절감</b><Ref href="https://eeheueklf.github.io/blog/vercel-next-image" /></>,
      <>달성 기록 인증 신청의 승인 흐름을 Discord 알림과 Supabase RLS 권한 분리로 구축해 <b>5월 이후 누적 493건 처리</b></>,
      '스킬트리 저장 요청을 1500ms Debounce로 묶어 연달아 찍어도 한 번만 저장하고, 대기 중 페이지를 떠나면 사라지던 마지막 변경을 keepalive 요청으로 보존',
      '홈에서 계산기를 바로 여는 Quick Access 패널을 구현하고, 즐겨찾기 → 최근 방문 → 주력 직업별 기본값 순으로 슬롯을 채워 첫 방문 유저에게도 빈 칸 없이 제공',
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
    desc: '노션 템플릿을 공유하고 카테고리별로 찾아보는 서비스입니다. 혼자 기획·개발했으며, 느린 첫 화면과 카테고리를 타고 들어가다 길을 잃는 문제를 주로 다뤘습니다.',
    items: [
      <>High 우선순위로 preload되던 폰트 3개(884KB)가 LCP 이미지를 뒤로 미는 것을 찾아 시스템 폰트와 SVG 로고로 교체, <b>LCP 모바일 6.6s에서 1.7s, 데스크톱 1.2s에서 0.4s로 단축</b><Ref href="https://eeheueklf.github.io/docs/dev/noiton-lcp" /></>,
      <>검색엔진이 카테고리 페이지를 따로 인식하도록 <code>?category=</code> 쿼리스트링을 <code>/templates/a/b/c</code> 경로로 바꾸고, 서버 컴포넌트가 경로를 읽어 목록과 브레드크럼을 HTML로 그리도록 변경. sitemap·JSON-LD·OG 메타 추가</>,
      '좋아요 토글에 TanStack Query 낙관적 업데이트를 적용하고, 카드마다 보내던 조회 요청(N번)을 id 목록 1회 조회로 통합',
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
    sub: '한국어 타자 연습 플랫폼 · 2인 팀 프로젝트 (Frontend) · 2025.08 - 2025.10',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Styled-components', 'Hangul.js', 'Web Audio API', 'Jest'],
    desc: '타수와 정확도를 실시간으로 측정해 보여 주는 한국어 타자 연습 서비스입니다. 2인 팀에서 프론트엔드를 담당했습니다.',
    items: [
      <>마운트 후에야 그려져 위 내용을 밀어내던 키보드의 자리를 같은 높이(236px)의 Skeleton으로 먼저 확보해 <b>CLS 0.137에서 0 달성</b> (Lighthouse)</>,
      <>효과음을 <code>AudioBuffer</code>로 미리 디코딩해 빠르게 쳐도 소리가 밀리지 않는 재생 구현</>,
      <>정확도·타수 계산을 순수 함수로 분리하고 겹받침·쌍자음·0 나누기 케이스를 포함한 Jest 테스트 작성, <b>계산 모듈 라인 커버리지 100% 달성</b></>,
      '자주 바뀌던 API 명세를 노션에서 Swagger로 옮겨 백엔드 팀원과 맞추고 PR 리뷰 규칙 적용',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/typinggame' },
      { label: 'Demo ↗', href: 'https://tyletype.vercel.app/' },
    ],
  },
];

export const EDUCATION = [
  { content: <><b>동국대학교</b> 컴퓨터정보통신공학부 컴퓨터공학전공 학사</>, date: '2021.03 - 2026.03' },
];

export const ACTIVITIES = [
  { content: <><b>동국대학교 여름 종합설계 결과 발표회 최우수상</b> (3인), 인테리어 이미지 생성 웹 서비스에서 비전 모델을 CLIP → SigLIP으로 교체하고 Python으로 파인튜닝</>, date: '2025.06' },
  { content: <><b>CAPS</b> 동국대학교 중앙 프로그래밍 동아리, 임원진 → 회장</>, date: '2021.03 - 2022.06' },
  { content: '아두이노 활용 코딩 교육 활동 (총 57시간), 시립서울청소년센터', date: '2022.06 - 2022.08' },
  { content: <>동국대학교 어드벤처디자인경진대회 <b>장려상</b>, 아두이노 기반 스마트 창문 제어 시스템 구현</>, date: '2021.12' },
];


// 프로젝트 상세(케이스 스터디). 사례 하나가 인쇄에서 한 쪽이 된다.
export const CASE_HEAD = '하유경 · Frontend Developer';
export const CASE_FOOT = { name: '하유경', email: 'eeheueklf@gmail.com' };

export const CASES = [
  {
    no: '01',
    projectId: 'ddingtown',
    project: '띵타운',
    topic: '계산기 검증',
    title: ['결과가 맞아 보여도 검증해', '계산기의 숨은 오류를 찾았습니다.'],
    summary: '소수 해를 반올림하던 기존 방식은 게임 규칙(2개 단위 제작, 재료 공유)을 예외 처리로 덧붙일수록 오류가 늘고, 가진 재료보다 많이 쓰는 조합까지 추천했습니다.',
    context: '띵타이쿤(게임) 유틸리티·커뮤니티 사이트 · 일 평균 방문 400명',
    role: '개인 프로젝트 (기획/개발/운영)',
    flow: ['반올림 방식의 오류 확인', '정수계획법(ILP) 모델로 교체', '완전탐색으로 검증', 'Jest 테스트로 계속 확인'],
    images: [{ src: '/img/resume/ddingtown-calculator.webp', width: 1200, height: 744, caption: '띵타운 제작 계산기 화면' }],
    found: '무작위 입력 1,000건 중 8.9%가 실행할 수 없는 계획이었습니다.',
    changed: '게임 규칙을 제약 조건으로 넣은 정수계획법(ILP) 모델로 교체했습니다.',
    result: <><b>최적해 비율 11% → 100%</b> (유저 기본 설정, 무작위 입력 1,000건). 평균 1ms에 계산하고, 중간재 재고까지 다루는 완전탐색을 따로 만들어 1,000건 모두 결과가 같음을 검증했습니다. 이후 Jest 테스트로 고정 입력과 무작위 500건을 계속 확인합니다.</>,
  },
  {
    no: '02',
    projectId: 'ddingtown',
    project: '띵타운',
    topic: '운영 비용',
    title: ['서비스가 멈춘 원인을 찾아', '요청을 87% 줄였습니다.'],
    summary: 'Edge Request가 월 300만 건으로 Vercel 무료 한도(월 100만 건)를 넘겨 서비스가 일시 정지됐습니다.',
    context: '띵타이쿤(게임) 유틸리티·커뮤니티 사이트 · 일 평균 방문 400명',
    role: '개인 프로젝트 (기획/개발/운영)',
    flow: ['크롤러 차단·prefetch 정리', 'Vercel Observability로 남은 원인 확인', '이미지를 Cloudflare R2·CDN으로 이전'],
    // 블로그 글(vercel-next-image)에 쓴 그림. 캡션에는 그림에 보이는 것만 적는다
    images: [
      { src: '/img/resume/ddingtown-edge-requests-before.png', width: 1200, height: 552, caption: '이전 전 · Vercel 사용량 화면의 Edge Requests 추이' },
      { src: '/img/resume/ddingtown-edge-requests-after.png', width: 1200, height: 499, caption: '이전 후 · Vercel 사용량 화면의 CDN Requests 추이' },
    ],
    found: '1차 대응 뒤에도 남은 원인은 Vercel이 직접 내보내던 정적 이미지 파일 요청이었습니다.',
    changed: '이미지를 Cloudflare R2에 올려 Cloudflare CDN에서 제공했습니다.',
    result: <><b>월 300만 → 약 39만 건, 약 87% 감소.</b> 이후 무료 플랜으로 운영하고 있습니다.</>,
    ref: 'https://eeheueklf.github.io/blog/vercel-next-image',
  },
  {
    no: '03',
    projectId: 'noiton',
    project: 'Noiton',
    topic: '첫 화면 성능',
    title: ['측정으로 진짜 원인을 찾아', '첫 화면을 빠르게 했습니다.'],
    summary: '썸네일 이미지 priority 조정은 개선 폭이 측정 편차 안이라 원인을 다시 분석했습니다.',
    context: '노션 템플릿 공유 서비스 · 2026.12 성능 개선',
    role: '개인 프로젝트 (기획/개발)',
    flow: ['썸네일 priority 조정', '측정 편차 안의 개선', '원인 재분석', '폰트·로고 교체'],
    images: [{ src: '/img/resume/noiton-home.webp', width: 1200, height: 744, caption: 'Noiton 메인 화면' }],
    found: 'High 우선순위로 preload되는 폰트 3개(884KB, 전송량의 76%)가 LCP 이미지를 뒤로 미는 것을 찾았습니다.',
    changed: '본문은 시스템 폰트로, 로고는 SVG로 교체했습니다.',
    result: <><b>LCP 모바일 6.6s → 1.7s, 데스크톱 1.2s → 0.4s</b> (운영 사이트, Lighthouse)</>,
    ref: 'https://eeheueklf.github.io/docs/dev/noiton-lcp',
  },
];
