// 이력서(/resume)의 내용. 이름·링크·기간·스택은 포트폴리오(/about)도 여기서 가져다 쓴다 (portfolio/stories.js).
import { ExtLink } from './links';
import styles from './content.module.css';

function Ref({ href }) {
  return (
    <span className={styles.ref}>
      {' · '}
      <ExtLink className={styles.refLink} href={href}>관련 글 ↗</ExtLink>
    </span>
  );
}
export const TAGLINE = '누적 방문자 3.8만 명 규모의 게임 유틸리티 사이트를 Next.js로 혼자 기획·개발·운영하는 프론트엔드 개발자입니다. 결과가 맞아 보여도 측정하고 검증해 숨은 원인을 찾고 고친 뒤 같은 지표로 다시 잽니다. 실행할 수 없는 계획을 추천하던 조합 계산기를 MILP로 바꿔 오류율을 8.9%에서 0%로 줄였고, 무료 한도 초과로 멈춘 서비스의 원인을 추적해 요청을 87% 줄였습니다.';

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
    icon: '/img/apps/ddingtown.svg',
    image: { src: '/img/resume/ddingtown-calculator.webp', width: 768, alt: '띵타운 제작 계산기 화면' },
    sub: '띵타이쿤(게임) 유틸리티 사이트 · 개인 프로젝트 (기획/개발/운영) · 2026.05 - 운영 중',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Vercel', 'Cloudflare R2', 'Discord OAuth 2.0', 'Jest'],
    desc: '마인크래프트 서버 띵타이쿤의 아이템 조합 계산기, 아이템 시세, 수익 영수증 등을 제공하는 웹사이트입니다. 2026년 6월 28일부터 5개월간 누적 방문자 3.8만 명, 최고 DAU 778명을 기록했습니다.',
    items: [
      <>연립방정식 해를 내림·보정하던 휴리스틱에 2개 단위 제작·재료 공유 규칙을 예외 처리로 추가하면서 보유 재료를 넘는 조합까지 추천하게 되어, 규칙을 제약 조건으로 둔 혼합정수선형계획법(MILP) 모델로 교체. <b>무작위 입력 1,000건에서 완전탐색 최적값 일치율 11.2% → 100%</b><Ref href="/blog/dev/ddingtown-calculator-ilp" /></>,
      'Jest 회귀 테스트로 MILP 최적값이 완전탐색과 같은지, 해가 모든 제약 조건을 만족하는지 확인하고 PR마다 CI에서 자동 실행',
      '스킬트리 저장 요청에 1500ms debounce를 적용해 연속 입력을 한 번의 저장으로 묶고 저장 대기 중 페이지를 떠날 때는 keepalive 요청으로 마지막 변경 사항을 전송해 유실 방지',
      <>Vercel 무료 한도 초과로 서비스가 멈추자 Observability로 정적 이미지 요청이 원인임을 확인한 뒤 이미지를 Cloudflare R2·CDN으로 옮겨 Edge Request를 <b>월 300만 건에서 약 39만 건으로 87% 줄이고</b> 무료 플랜으로 운영<Ref href="/blog/dev/vercel-next-image" /></>,
      '인증 신청자가 승인 상태를 직접 바꿀 수 있던 문제를 찾아, Supabase RLS로 신청은 본인의 대기 건만·승인/반려는 관리자만 하도록 권한 분리',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/ddingTown' },
      { label: 'Demo ↗', href: 'https://ddingtown.vercel.app/' },
    ],
  },
  {
    id: 'noiton',
    name: 'Noiton',
    icon: '/img/apps/noiton.webp',
    image: { src: '/img/resume/noiton-home.webp', width: 965, alt: 'Noiton 메인 화면' },
    sub: '노션 템플릿 공유 서비스 · 개인 프로젝트 (기획/개발) · 2026.01 - 2026.03 (2026.12 성능 개선)',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'NextAuth(Google)', 'TanStack Query'],
    desc: '노션 템플릿을 탐색하고 공유할 수 있는 플랫폼입니다. 템플릿을 카테고리별로 탐색하고, Google 로그인 후 직접 템플릿을 등록하거나 마음에 드는 템플릿을 좋아요로 저장할 수 있습니다.',
    items: [
      <>전체 전송량의 약 76%(884KB)를 차지하던 preload 폰트 3개를 시스템 폰트와 SVG 로고로 교체해 <b>LCP를 모바일 6.6s → 1.7s로 단축</b><Ref href="/blog/dev/noiton-lcp" /></>,
      <>카테고리를 구분하던 <code>?category=</code> 쿼리스트링을 <code>/templates/a/b/c</code> 경로로 바꿔 카테고리마다 고정 URL을 두고 sitemap·브레드크럼으로 연결해 <b>카테고리 페이지 91개를 Google 검색에 색인</b></>,
      '카드마다 보내던 좋아요 조회 요청을 id 목록 1회 조회로 통합하고 좋아요 토글은 TanStack Query 낙관적 업데이트로 클릭 즉시 반영한 뒤 실패하면 롤백',
      '좋아요 수와 인기순 점수를 트리거로 templates 컬럼에 미리 계산해 두고, 목록은 매번 집계하지 않고 이 컬럼 하나로 정렬',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/noiton' },
      { label: 'Demo ↗', href: 'https://noitoner.vercel.app/' },
    ],
  },
  {
    id: 'tyle',
    name: 'TYLE',
    icon: '/img/apps/tyle.svg',
    image: { src: '/img/resume/tyle-typing.webp', width: 768, alt: 'TYLE 타자 연습 화면' },
    sub: '한국어 타자 연습 플랫폼 · 2인 팀 프로젝트 (Frontend) · 2025.07 - 2025.10 (2026.01 - 2026.12 개선)',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Hangul.js', 'Web Audio API', 'Jest'],
    desc: '한국어 문장으로 타자를 연습하고 타수와 정확도를 확인하는 타자 연습 플랫폼입니다.',
    items: [
      <>마운트 전 자리가 없던 키보드는 서버 HTML로, 문장 영역은 같은 높이의 Skeleton으로 자리를 잡아 <b>CLS를 0.137에서 0으로 낮춤</b><Ref href="/blog/dev/tyle-cls" /></>,
      <>타수·정확도 계산을 순수 함수로 분리하고 겹받침·쌍자음·이중모음, 경과 시간 0 이하 등 Jest 테스트로 <b>라인·분기 커버리지 100% 달성</b><Ref href="/blog/dev/tyle-test" /></>,
      <>빠르게 칠 때 <code>{'<audio>'}</code> 태그로는 소리가 밀리던 문제를 <code>AudioBuffer</code>에 효과음을 미리 디코딩해 키 입력마다 새로 재생하는 방식으로 해결<Ref href="/blog/dev/tyle-performance" /></>,
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/typinggame' },
      { label: 'Demo ↗', href: 'https://tyletype.vercel.app/' },
    ],
  },
  {
    id: 'hirilog',
    name: '히리로그',
    icon: '/img/apps/hirilog.svg',
    sub: '개발 블로그 · 개인 프로젝트 (기획/개발/운영) · 2025.08 - 운영 중',
    stack: ['Astro', 'React', 'TypeScript', 'GitHub Pages'],
    desc: '개발기·회고·공부 노트를 모아 두는 개인 블로그입니다.',
    items: [],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/eeheueklf.github.io' },
      { label: 'Demo ↗', href: 'https://eeheueklf.github.io/' },
    ],
  },
  // 아래 팀 프로젝트는 소개 문단(desc) 없이 스택과 항목만 보인다
  {
    id: 'donggae',
    name: 'Donggae',
    sub: '동국대 개발자 팀 모집 커뮤니티 · 5인 팀 프로젝트 (Frontend) · 2023.11 - 2023.12',
    stack: ['React 18', 'react-router', 'axios', 'CSS Modules'],
    items: [
      '필요한 API 18개를 이슈로 정리해 백엔드와 명세를 맞추고 프론트 작업을 PR 24개로 반영',
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/juhno1023/Donggae' },
    ],
  },
];

// AI 개발 자동화: Project 와 같은 모양(이름·부제·스택·항목·링크). 이미지·소개 문단(desc)은 없다
export const AI_AUTOMATION = [
  {
    id: 'ddingtown-ops',
    name: '인증 배너 운영 자동화',
    sub: '띵타운 인증 승인·홈 배너 운영 절차',
    stack: ['Claude Code', 'Figma Plugin API', 'Supabase'],
    items: [
      '디스코드 인증 알림 정리·중복 판정을 Claude Code 스킬과 매일 예약 실행으로 먼저 자동화하고, 규칙이 정해진 뒤에는 Figma 플러그인이 Supabase 승인 건을 직접 읽어 중복 제거·배너 생성까지 처리하도록 코드로 옮김',
      <>매일 13:00 예약 실행으로 홈 배너 교체·커밋·배포를 자동화하고, 이 절차로 <b>인증 86건 처리·홈 배너 49개 제작</b></>,
    ],
    links: [
      { label: 'Blog ↗', href: '/blog/dev/ddingtown-ops-automation' },
    ],
  },
  {
    id: 'mars',
    name: 'MARS',
    icon: '/img/apps/mars.svg',
    sub: '데스크톱 플래너 위젯 · 개인 프로젝트 · 2026.08 - 운영 중',
    stack: ['Electron', 'React', 'TypeScript', 'electron-updater'],
    items: [
      <>Claude Code 대화 기록에서 사람이 보낸 글만 골라 작업 구간으로 묶고, 세션 제목이나 그 시간의 커밋 제목으로 이름을 붙여 플래너 시간 블록으로 자동 제안해 하루 작업 기록을 확인만 하면 되게 함<Ref href="/blog/dev/mars-v11-to-v20" /></>,
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/MARS' },
      { label: 'Releases ↗', href: 'https://github.com/eeheueklf/MARS/releases' },
    ],
  },
];

export const EDUCATION = [
  { content: <><b>동국대학교</b> 컴퓨터정보통신공학부 컴퓨터공학전공 학사</>, date: '2021.03 - 2026.03' },
];

export const ACTIVITIES = [
  { content: <><b>동국대학교 여름 종합설계 결과 발표회 최우수상</b> (3인), 인테리어 이미지 생성 서비스의 비전 모델을 CLIP → SigLIP으로 교체·파인튜닝</>, date: '2025.06' },
  { content: <><b>CAPS</b> (동국대학교 중앙 프로그래밍 동아리), 임원진 · 회장, 중앙동아리 승격과 함께 대규모 신입 모집을 이끌며 동아리 규모를 30명에서 200명으로 확장</>, date: '2021.09 - 2022.06' },
  { content: '아두이노 활용 코딩 교육 활동 (총 57시간), 시립서울청소년센터', date: '2022.06 - 2022.08' },
  { content: <>동국대학교 어드벤처디자인경진대회 <b>장려상</b>, 아두이노 기반 스마트 창문 제어 시스템 구현</>, date: '2021.12' },
];
