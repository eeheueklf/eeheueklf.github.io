// /about(포트폴리오)에서 들려주는 이야기. 이름·링크·기간·스택은 이력서와 같은 about/content.jsx 에서 가져오고, 여기에는 이야기만 둔다.
// 수치를 고칠 때는 이력서의 같은 수치도 함께 고친다.
import { AI_AUTOMATION, PROJECTS } from '@/src/components/about/content.jsx';

export const CLAIM = '잘 돌아가는 것 같아도, 일단 재 봅니다.';
export const INTRO = '사이트가 멈췄을 때도 화면이 느렸을 때도 원인은 처음 짐작한 곳에 없었습니다. 그래서 고치기 전에 먼저 재고 고친 뒤에 같은 지표로 다시 잽니다. 혼자 운영하는 게임 유틸리티 사이트 띵타운에는 5개월 동안 3.8만\u00a0명이 다녀갔습니다.';

// tone: 화면 뒤에 까는 색 (그 서비스에서 쓰는 색)
// facts: 쓰는 사람에 관한 수치. metrics: 크게 보여 줄 결과 두 개.
// items: 한 일을 한 줄씩, 명사형으로 끝낸다. [글자](글 주소)는 블로그 글 링크가 된다
const STORIES = [
  {
    id: 'ddingtown',
    tone: '#2f4a9c',
    intro: '게임에서 곡괭이 하나 사려는데 시세를 한눈에 볼 곳이 없어서 만들었습니다. 지금은 조합 계산기와 시세, 수익 영수증을 제공합니다. 기획부터 디자인, 개발, 운영, 문의 응대까지 혼자 맡고 있습니다.',
    facts: [
      ['5개월 누적 방문자', '3.8만 명'],
      ['최고 DAU', '778명'],
      ['반영한 유저 제안', '35건 이상'],
      ['유저가 제보한 시세', '375건'],
    ],
    metrics: [
      { name: '최적값 일치율', before: '11.2%', after: '100%' },
      { name: '월 Edge Request', before: '300만 건', after: '39만 건' },
    ],
    items: [
      '만들 수 없는 조합을 추천한다는 제보를 받고 [제작 규칙을 조건으로 넣은 혼합정수선형계획법(MILP)으로 계산기를 다시 설계](ddingtown-calculator-ilp)해, 무작위 입력 1,000건 중 89건이던 실행할 수 없는 계획을 0건으로 줄임',
      '요청이 무료 한도의 세 배를 넘어 사이트가 멈추자 Vercel Observability로 주된 원인이 이미지임을 확인하고, [이미지를 Cloudflare R2로 이전](vercel-next-image)해 무료 요금제로 계속 운영',
      '신청자가 자기 신청을 직접 승인할 수 있던 문제를 찾아 Supabase RLS로 관리자만 승인하도록 제한하고, 디스코드 알림은 서버에서 전송하도록 변경',
      '저장을 기다리는 1.5초 사이에 페이지를 닫아도 마지막 변경이 남도록 keepalive 요청으로 바로 저장',
      '마우스를 올려야 열리던 상단 메뉴를 휴대폰에서는 하단 탭과 바텀 시트로 분리',
      '테스트를 통과한 AI 리팩터링 PR을 직접 읽어 실수 7개를 찾고, AI가 작업을 마치면 바뀐 파일을 보여 주는 확인 단계 추가',
    ],
    chart: true,
    shot: { src: '/img/portfolio/ddingtown-mobile-menu.webp', width: 560, height: 809, alt: '휴대폰에서 해양 메뉴를 바텀 시트로 연 화면' },
  },
  {
    id: 'noiton',
    tone: '#dcbf95',
    intro: '노션 템플릿을 카테고리별로 찾고, 직접 올리거나 좋아요로 모아 두는 서비스입니다.',
    metrics: [
      { name: '모바일 LCP', before: '6.6초', after: '1.7초' },
      { name: 'Google 색인', after: '91개' },
    ],
    items: [
      '이미지 우선순위를 조정해도 LCP가 그대로라 네트워크 요청을 다시 확인하고, [이미지보다 먼저 내려오던 폰트 3개를 시스템 폰트와 SVG 로고로 교체](noiton-lcp)해 전송량의 76%를 차지하던 요청 제거',
      '쿼리스트링으로만 구분하던 카테고리에 고정 주소를 만들고 sitemap과 브레드크럼으로 연결해 카테고리 페이지 91개를 Google에 색인',
      '카드마다 보내던 좋아요 조회를 ID 목록 조회 한 번으로 합치고, 좋아요는 누르는 즉시 반영한 뒤 요청이 실패하면 복구',
      '목록을 열 때마다 세던 좋아요 수와 인기순 점수를 DB 트리거로 미리 계산해 컬럼 하나로 정렬',
      '[페이지는 서버 컴포넌트로 두고 입력을 받는 곳에만 use client를 쓰는 규칙](noiton-render)을 세워 서버와 클라이언트의 역할 분리',
      '여러 컴포넌트에 흩어진 유저 정보 수정 코드를 [DB, 세션, 전역 상태를 차례로 갱신하는 훅 하나로 통합](notion-rtk)',
    ],
  },
  {
    id: 'tyle',
    tone: '#e2b4b2',
    intro: '한국어 문장으로 타자를 연습하는 서비스입니다. 오늘의 문장, 긴 글, 헌법 따라치기, 타자 게임이 있습니다. 2인 팀에서 UI 설계와 프론트엔드를 맡았고 타자 속도를 정확하게 재는 데 가장 신경 썼습니다.',
    metrics: [
      { name: 'CLS', before: '0.137', after: '0' },
      { name: '계산 로직 테스트 커버리지', after: '100%' },
    ],
    items: [
      '늦게 뜨는 문장 영역과 키보드가 먼저 보이던 화면을 밀어내지 않도록 [서버 HTML과 같은 높이의 Skeleton으로 자리를 먼저 확보](tyle-cls)',
      '글자 수로는 셀 수 없는 한글 타수를 맞게 세는지 확인하려고 [계산을 순수 함수로 분리해 겹받침, 이중모음, 경과 시간 0까지 Jest로 테스트](tyle-test)',
      '빠르게 치면 끊기던 audio 태그를 걷어 내고 [Web Audio API로 효과음을 미리 디코딩해 키마다 새로 재생](next-sidepj)',
      '0.1초마다 반복되던 자모 분리를 [입력이 바뀔 때만 계산하도록 변경](tyle-performance)',
      '소설이 문장 중간에서 끊기지 않도록 [문장이 끝나는 곳에서 먼저 줄을 나누는 정규식](tyle-lookbehind) 적용',
      '자주 바뀌던 API 명세를 노션에서 Swagger로 옮겨 백엔드 팀원과 같은 문서를 기준으로 연동',
    ],
  },
];

const MORE = [
  { id: 'mars', line: 'Claude Code로 일한 시간을 달력에 채워 주는 데스크톱 위젯입니다. AI로 고칠 때마다 기존 기능이 깨지지 않았는지 확인하려고 핵심 로직에 테스트 86개를 두었습니다.', image: { src: '/img/portfolio/mars-calendar.webp', width: 1600, height: 813, alt: '날짜마다 작업 시간과 작업 수가 채워진 MARS 월간 달력. 개인 일정은 가렸습니다' } },
  { id: 'ddingtown-ops', icon: '/img/apps/ddingtown.svg', line: '띵타운 유저의 인증을 모아 홈 배너로 만드는 작업을 자동화했습니다. 처음에는 AI에게 분류를 맡기며 규칙을 정했고, 규칙이 정해진 일은 Figma 플러그인으로 옮겼습니다. 승인과 마지막 검수는 직접 하면서 인증 86건을 배너 49개로 만들었습니다.', image: { src: '/img/portfolio/ddingtown-banner.webp', width: 505, height: 216, alt: '유저 캐릭터 세 명과 한마디가 들어간 띵타운 홈 배너' } },
  { id: 'hirilog', line: '개발 기록과 공부 노트를 모아 두는 이 블로그입니다. 홈의 서류철도 직접 만들었습니다.' },
  { id: 'donggae', line: '동국대 개발자 팀 모집 커뮤니티입니다. 5인 팀에서 프론트엔드를 맡아 API 18개의 명세를 백엔드와 맞췄습니다.' },
];

const byId = new Map([...PROJECTS, ...AI_AUTOMATION].map(project => [project.id, project]));

// sub 는 "설명 · 역할 · 기간". 기간 뒤 괄호(개선 시기)는 이력서에만 둔다
function withProject(story) {
  const project = byId.get(story.id);
  const [kind, ...rest] = project.sub.split(' · ');
  const period = rest.length ? rest.pop().replace(/\s*\(.*\)$/, '') : '';
  return { ...project, kind, role: rest.join(' · '), period, ...story };
}

export const WORKS = STORIES.map(withProject);
export const OTHERS = MORE.map(withProject);
