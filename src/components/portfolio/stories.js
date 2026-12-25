// /about(포트폴리오)에서 들려주는 이야기. 이름·링크·기간·스택은 이력서와 같은 about/content.jsx 에서 가져오고, 여기에는 이야기만 둔다.
// 수치를 고칠 때는 이력서의 같은 수치도 함께 고친다.
import { AI_AUTOMATION, PROJECTS } from '@/src/components/about/content.jsx';

export const CLAIM = '잘 돌아가는 것 같아도, 일단 재 봅니다.';
export const INTRO = '사이트가 멈췄을 때도 화면이 느렸을 때도 원인은 처음 짐작한 곳에 없었습니다. 그래서 고치기 전에 먼저 재고 고친 뒤에 같은 지표로 다시 잽니다. 혼자 운영하는 게임 유틸리티 사이트 띵타운에는 5개월 동안 3.8만\u00a0명이 다녀갔습니다.';

// tone: 화면 뒤에 까는 색 (그 서비스에서 쓰는 색)
// facts: 쓰는 사람에 관한 수치. cases: metric 에서 before → after, background(알아챈 상황) → steps([이름, 한 일과 이유]) → results. more: 짧게 적는 일. 제목은 한 일을 문장으로, 목록은 명사형으로 끝낸다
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
    cases: [
      {
        metric: '최적값 일치율', before: '11.2%', after: '100%',
        title: '늘 최적 조합을 찾게 계산기를 다시 설계했습니다',
        background: '“계산기가 만들 수 없는 걸 만들라고 한다”는 제보를 받았습니다. 무작위 입력 1,000건 중 89건이 가진 재료로 실행할 수 없는 계획이었습니다.',
        steps: [
          ['원인', '보유한 중간 재료를 원재료 개수로 바꿔 합친 계산 방식'],
          ['판단', '예외를 더 붙이면 비슷한 오류가 또 날 수 있어 계산 구조 변경'],
          ['선택', '중간 재료와 제작 규칙을 그대로 조건으로 넣을 수 있는 혼합정수선형계획법(MILP)'],
        ],
        results: ['실행할 수 없는 계획 89건 → 0건', '완전탐색 최적값과 1,000건 모두 일치'],
        post: '/blog/dev/ddingtown-calculator-ilp',
      },
      {
        metric: '월 Edge Request', before: '300만 건', after: '39만 건',
        title: '멈춘 사이트의 원인을 찾아 요청을 줄였습니다',
        background: '요청이 무료 한도의 세 배를 넘어 사이트가 멈췄습니다. 유료 요금제로 바꿔도 사용자가 늘면 매달 반복될 것 같아 원인부터 찾았습니다.',
        steps: [
          ['첫 시도', '크롤러와 페이지 미리 불러오기 차단'],
          ['원인', 'Vercel Observability에서 이미지가 주된 원인임을 확인'],
          ['선택', '전송 요금이 없는 Cloudflare R2로 이미지 이전'],
        ],
        results: ['월 요청 약 87% 감소', '지금도 무료 요금제로 운영'],
        chart: true,
        post: '/blog/dev/vercel-next-image',
      },
    ],
    more: [
      { title: '승인 권한의 빈틈을 막았습니다', items: ['신청자가 자기 신청을 직접 승인할 수 있고 디스코드 알림 주소도 노출된 문제 발견', 'Supabase RLS로 관리자만 승인하도록 제한, 알림은 서버에서 전송'] },
      { title: '마지막 변경까지 저장되게 했습니다', items: ['1.5초 기다렸다가 저장해 연속 입력을 요청 한 번으로 통합', '그 사이 페이지를 닫아도 keepalive 요청으로 마지막 변경 저장'] },
      { title: '휴대폰에서 쓰기 편한 메뉴를 만들었습니다', items: ['마우스를 올려야 열리던 상단 메뉴를 하단 탭과 바텀 시트로 분리'], image: { src: '/img/portfolio/ddingtown-mobile-menu.webp', width: 560, height: 809, alt: '휴대폰에서 해양 메뉴를 바텀 시트로 연 화면' } },
      { title: 'AI가 짠 코드도 직접 검토했습니다', items: ['테스트를 통과한 AI 리팩터링 PR에서 중복 함수, 범위 밖 수정 등 실수 7개 발견', 'AI가 작업을 마치면 바뀐 파일을 보여 주는 단계 추가', 'PR마다 타입 검사, lint, 테스트, 빌드 자동 실행'] },
    ],
  },
  {
    id: 'noiton',
    tone: '#dcbf95',
    intro: '노션 템플릿을 카테고리별로 찾고, 직접 올리거나 좋아요로 모아 두는 서비스입니다.',
    cases: [
      {
        metric: '모바일 LCP', before: '6.6초', after: '1.7초',
        title: '느린 첫 화면의 원인을 찾아 고쳤습니다',
        background: '이미지와 폰트 용량을 줄인 뒤에도 LCP가 6.6초였습니다. 목표인 2.5초에 한참 못 미쳤습니다.',
        steps: [
          ['첫 시도', '이미지 우선순위 조정, 전후 다섯 번씩 재 보니 측정 편차 안의 차이'],
          ['원인', '폰트 3개가 이미지보다 먼저 내려오는 것을 네트워크 요청에서 확인'],
          ['선택', '본문은 시스템 폰트, 로고는 SVG로 바꿔 폰트 요청 제거'],
        ],
        results: ['전송량의 76%를 차지하던 폰트 제거', '데스크톱 LCP도 1.2초 → 0.4초'],
        post: '/blog/dev/noiton-lcp',
      },
      {
        metric: 'Google 색인', after: '91개',
        title: '카테고리 페이지가 검색에 나오게 했습니다',
        background: '카테고리를 쿼리스트링으로만 구분해서 카테고리마다 고정된 주소가 없었습니다.',
        steps: [
          ['주소', '카테고리마다 고정 경로 부여, 쿼리스트링에는 정렬만 유지'],
          ['연결', 'DB의 카테고리 목록으로 sitemap을 채우고 상위 카테고리와 브레드크럼으로 연결'],
        ],
        results: ['카테고리 페이지 91개 Google 색인'],
      },
    ],
    more: [
      { title: '좋아요가 바로 반영되게 했습니다', items: ['누르는 즉시 화면에 반영하고 요청이 실패하면 복구', '카드마다 보내던 좋아요 조회를 ID 목록 조회 한 번으로 통합'] },
      { title: '인기순을 미리 계산해 두었습니다', items: ['목록을 열 때마다 세던 좋아요 수를 DB 트리거로 미리 계산', '좋아요 수와 인기순 점수를 컬럼에 저장해 컬럼 하나로 정렬'] },
      { title: '서버와 클라이언트의 역할을 나눴습니다', items: ['TYLE에서 거의 모든 화면에 use client를 붙여 서버 렌더링을 제대로 쓰지 못한 경험', '페이지는 서버 컴포넌트로 두고 검색창처럼 입력을 받는 곳에만 use client 사용'], post: '/blog/dev/noiton-render' },
      { title: '흩어진 유저 정보 수정을 한곳에 모았습니다', items: ['컴포넌트마다 흩어진 수정 코드를 훅 하나로 통합', 'DB, 세션, 전역 상태를 차례로 갱신해 여러 화면에 바로 반영'], post: '/blog/dev/notion-rtk' },
    ],
  },
  {
    id: 'tyle',
    tone: '#e2b4b2',
    intro: '한국어 문장으로 타자를 연습하는 서비스입니다. 오늘의 문장, 긴 글, 헌법 따라치기, 타자 게임이 있습니다. 2인 팀에서 UI 설계와 프론트엔드를 맡았고 타자 속도를 정확하게 재는 데 가장 신경 썼습니다.',
    cases: [
      {
        metric: 'CLS', before: '0.137', after: '0',
        title: '화면이 밀리지 않게 자리를 먼저 잡았습니다',
        background: '새로고침할 때마다 문장 영역과 키보드가 늦게 나타나 먼저 보이던 화면이 밀렸습니다.',
        steps: [
          ['첫 시도', '키보드를 빠르게 그릴 방법 탐색'],
          ['원인', '서버가 보낸 HTML에 두 영역의 자리가 없음'],
          ['선택', '키보드는 서버 HTML에 바로 그리고, 문장 영역은 높이가 같은 Skeleton 먼저 표시'],
        ],
        results: ['늦게 떠도 밀리지 않는 첫 화면'],
        post: '/blog/dev/tyle-cls',
      },
      {
        metric: '계산 로직 테스트 커버리지', after: '100%',
        title: '한글 타수를 정확하게 세는지 검증했습니다',
        background: '‘맑은’은 두 글자지만 자판은 일곱 번 누릅니다. 겹받침과 이중모음까지 맞게 세는지 확인해야 했습니다.',
        steps: [
          ['원인', '계산 코드가 화면 컴포넌트에 섞여 있어 테스트하기 어려움'],
          ['선택', '화면 없이도 검사할 수 있게 계산을 순수 함수로 분리'],
          ['검증', '입력 직후 경과 시간이 0인 경우까지 Jest로 확인'],
        ],
        results: ['계산 로직의 모든 줄과 분기 테스트'],
        post: '/blog/dev/tyle-test',
      },
    ],
    more: [
      { title: '빠르게 쳐도 효과음이 밀리지 않게 했습니다', items: ['audio 태그로는 빠르게 칠 때 소리가 끊기고 늦게 나는 문제', 'Web Audio API로 미리 디코딩해 두고 키를 누를 때마다 새로 재생'], post: '/blog/dev/next-sidepj' },
      { title: '반복되던 타수 계산을 줄였습니다', items: ['0.1초마다 타수를 갱신하며 무거운 자모 분리까지 반복하던 문제', '입력이 바뀔 때만 자모를 분리하고 그 사이에는 앞의 값 재사용'], post: '/blog/dev/tyle-performance' },
      { title: '긴 글을 문장 단위로 나눴습니다', items: ['길이로만 잘라 소설이 문장 중간에서 끊기던 문제', '문장이 끝나는 곳에서 먼저 나누고 너무 긴 문장만 길이로 다시 분리'], post: '/blog/dev/tyle-lookbehind' },
      { title: 'API 명세를 Swagger로 옮겼습니다', items: ['노션에서 자주 바뀌던 명세를 Swagger로 이전', '백엔드 팀원과 같은 문서를 기준으로 연동'] },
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
