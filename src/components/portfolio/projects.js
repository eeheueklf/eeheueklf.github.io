// 프로젝트의 이름·링크·기간·스택. 포트폴리오(/about, stories.js)와 홈 서류철의 'apps' 칸(lib/apps.js)이 함께 쓴다.
// sub 는 "설명 · 역할 · 기간". desc 는 'apps' 종이에 비치는 소개라 데모가 있는 프로젝트에만 둔다
export const PROJECTS = [
  {
    id: 'ddingtown',
    name: '띵타운',
    icon: '/img/apps/ddingtown.svg',
    image: { src: '/img/resume/ddingtown-calculator.webp', width: 768, alt: '띵타운 제작 계산기 화면' },
    sub: '띵타이쿤(게임) 유틸리티 사이트 · 개인 프로젝트 (기획/개발/운영) · 2026.05 - 운영 중',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Vercel', 'Cloudflare R2', 'Discord OAuth 2.0', 'Jest'],
    desc: '마인크래프트 서버 띵타이쿤의 아이템 조합 계산기, 아이템 시세, 수익 영수증 등을 제공하는 웹사이트입니다. 2026년 6월 28일부터 5개월간 누적 방문자 3.8만 명, 최고 DAU 778명을 기록했습니다.',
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
    sub: '노션 템플릿 공유 서비스 · 개인 프로젝트 (기획/개발) · 2026.01 - 2026.03',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'NextAuth(Google)', 'TanStack Query'],
    desc: '노션 템플릿을 탐색하고 공유할 수 있는 플랫폼입니다. 템플릿을 카테고리별로 탐색하고, Google 로그인 후 직접 템플릿을 등록하거나 마음에 드는 템플릿을 좋아요로 저장할 수 있습니다.',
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
    sub: '한국어 타자 연습 플랫폼 · 2인 팀 프로젝트 (Frontend) · 2025.07 - 2025.10',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Hangul.js', 'Web Audio API', 'Jest'],
    desc: '한국어 문장으로 타자를 연습하고 타수와 정확도를 확인하는 타자 연습 플랫폼입니다.',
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
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/eeheueklf.github.io' },
      { label: 'Demo ↗', href: 'https://eeheueklf.github.io/' },
    ],
  },
  {
    id: 'donggae',
    name: 'Donggae',
    sub: '동국대 개발자 팀 모집 커뮤니티 · 5인 팀 프로젝트 (Frontend) · 2023.11 - 2023.12',
    stack: ['React 18', 'react-router', 'axios', 'CSS Modules'],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/juhno1023/Donggae' },
    ],
  },
  {
    id: 'ddingtown-ops',
    name: '인증 배너 운영 자동화',
    sub: '띵타운 인증 승인·홈 배너 운영 절차',
    stack: ['Claude Code', 'Figma Plugin API', 'Supabase'],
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
    desc: 'Claude Code 작업 시간을 달력에 기록하는 데스크톱 위젯입니다.',
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/MARS' },
      { label: 'Releases ↗', href: 'https://github.com/eeheueklf/MARS/releases' },
    ],
  },
];
