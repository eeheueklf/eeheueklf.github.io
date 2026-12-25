// /about(포트폴리오)에서 들려주는 이야기. 이름·링크·기간·스택은 이력서와 같은 about/content.jsx 에서 가져오고, 여기에는 이야기만 둔다.
// 수치를 고칠 때는 이력서의 같은 수치도 함께 고친다.
import { AI_AUTOMATION, PROJECTS } from '@/src/components/about/content.jsx';

export const CLAIM = '잘 돌아가는 것 같아도, 일단 재 봅니다.';
export const INTRO = '사이트가 멈췄을 때도 화면이 느렸을 때도 원인은 처음 짐작한 곳에 없었습니다. 그래서 고치기 전에 먼저 재고 고친 뒤에 같은 지표로 다시 잽니다. 혼자 운영하는 게임 유틸리티 사이트 띵타운에는 5개월 동안 3.8만\u00a0명이 다녀갔습니다.';

// tone: 화면 뒤에 까는 색 (그 서비스에서 쓰는 색)
// facts: 쓰는 사람에 관한 수치. cases: metric 에서 before → after, background(알아챈 상황) → steps([이름, 한 일과 이유]) → results. more: 수치 없이 짧게 적는 일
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
        title: '만들 수 없는 조합을 알려 주던 계산기',
        background: '“계산기가 만들 수 없는 걸 만들라고 한다”는 제보를 받았습니다. 무작위 입력 1,000건 중 89건이 가진 재료로 실행할 수 없는 계획이었습니다.',
        steps: [
          ['원인', '보유한 중간 재료를 원재료 개수로 바꿔 합친 계산이 틀렸습니다.'],
          ['판단', '예외를 더 붙이면 비슷한 오류가 또 날 수 있어 계산 구조를 바꾸기로 했습니다.'],
          ['선택', '중간 재료와 제작 규칙을 그대로 조건으로 넣을 수 있는 혼합정수선형계획법(MILP)\u2060을 골랐습니다.'],
        ],
        results: ['실행할 수 없는 계획 89건 → 0건', '완전탐색 최적값과 1,000건 모두 일치'],
        post: '/blog/dev/ddingtown-calculator-ilp',
      },
      {
        metric: '월 Edge Request', before: '300만 건', after: '39만 건',
        title: '무료 한도를 넘겨 멈춘 사이트',
        background: '요청이 무료 한도의 세 배를 넘어 사이트가 멈췄습니다. 유료 요금제로 바꿔도 사용자가 늘면 매달 반복될 것 같아 원인부터 찾았습니다.',
        steps: [
          ['첫 시도', '크롤러와 페이지 미리 불러오기를 의심해 막았습니다.'],
          ['원인', 'Vercel Observability에서 요청이 늘어난 주된 원인이 이미지라는 것을 확인했습니다.'],
          ['선택', '이미지를 전송 요금이 없는 Cloudflare R2로 옮겼습니다.'],
        ],
        results: ['월 요청 약 87% 감소', '지금도 무료 요금제로 운영'],
        chart: true,
        post: '/blog/dev/vercel-next-image',
      },
    ],
    more: [
      { title: '신청자가 직접 승인할 수 있던 문제', body: '인증 흐름을 점검하다가 신청자가 자기 신청을 승인 상태로 바꿀 수 있는 것을 발견했습니다. 디스코드 알림 주소도 브라우저에 노출돼 있었습니다. Supabase RLS로 관리자만 승인할 수 있게 막고 알림은 서버에서 보내게 바꿨습니다.' },
      { title: '마지막 변경까지 자동 저장', body: '입력할 때마다 요청을 보내지 않도록 1.5초를 기다렸다가 저장합니다. 그 사이에 페이지를 닫으면 마지막 변경이 사라져서 떠나는 순간에는 keepalive 요청으로 바로 저장합니다.' },
      { title: '휴대폰 화면에 맞춘 메뉴', body: '마우스를 올려야 열리는 상단 메뉴는 휴대폰에서 쓰기 불편했습니다. 휴대폰에서는 직업 탭을 화면 아래에 고정하고 하위 메뉴를 바텀 시트로 엽니다.', image: { src: '/img/portfolio/ddingtown-mobile-menu.webp', width: 560, height: 809, alt: '휴대폰에서 해양 메뉴를 바텀 시트로 연 화면' } },
      { title: 'AI가 짠 코드 검토', body: 'AI가 리팩터링한 PR이 테스트를 모두 통과했는데 직접 읽어 보니 중복 함수나 범위 밖 수정 같은 실수가 7개 있었습니다. 그 뒤로 AI가 작업을 마치면 바뀐 파일이 보이게 했습니다. 타입 검사, lint, 테스트, 빌드는 PR마다 자동으로 돌립니다.' },
    ],
  },
  {
    id: 'noiton',
    tone: '#dcbf95',
    intro: '노션 템플릿을 카테고리별로 찾고, 직접 올리거나 좋아요로 모아 두는 서비스입니다.',
    cases: [
      {
        metric: '모바일 LCP', before: '6.6초', after: '1.7초',
        title: '이미지보다 먼저 내려오던 폰트',
        background: '이미지와 폰트 용량을 줄인 뒤에도 LCP가 6.6초였습니다. 목표인 2.5초에 한참 못 미쳤습니다.',
        steps: [
          ['첫 시도', '이미지 우선순위를 조정하고 전후를 다섯 번씩 쟀지만 측정 편차 안의 차이였습니다.'],
          ['원인', '네트워크 요청을 다시 보니 폰트 3개가 이미지보다 먼저 내려오고 있었습니다.'],
          ['선택', '본문은 시스템 폰트로, 로고는 SVG로 바꿔 폰트를 아예 받지 않게 했습니다.'],
        ],
        results: ['전송량의 76%를 차지하던 폰트 제거', '데스크톱 LCP도 1.2초 → 0.4초'],
        post: '/blog/dev/noiton-lcp',
      },
      {
        metric: 'Google 색인', after: '91개',
        title: '검색에 나오는 카테고리 페이지',
        background: '카테고리를 쿼리스트링으로만 구분해서 카테고리마다 고정된 주소가 없었습니다.',
        steps: [
          ['주소', '카테고리마다 고정된 경로를 만들고 쿼리스트링에는 정렬만 남겼습니다.'],
          ['연결', 'DB의 카테고리 목록으로 sitemap을 채우고 상위 카테고리와 브레드크럼으로 이었습니다.'],
        ],
        results: ['카테고리 페이지 91개가 Google에 색인'],
      },
    ],
    more: [
      { title: '누르면 바로 바뀌는 좋아요', body: '서버 응답을 기다리지 않고 화면부터 바꾸고 요청이 실패하면 되돌립니다. 카드마다 좋아요 여부를 따로 조회하던 요청은 내가 좋아요한 ID 목록을 한 번 받아 함께 쓰게 했습니다.' },
      { title: '미리 계산해 두는 인기순', body: '목록을 열 때마다 좋아요를 세지 않으려고 좋아요 수와 인기순 점수를 컬럼에 저장합니다. 값이 바뀌면 DB 트리거가 갱신하고 목록은 그 컬럼으로 정렬합니다.' },
      { title: '꼭 필요한 곳에만 use client', body: '앞서 만든 TYLE에서는 거의 모든 화면에 use client를 붙여 서버 렌더링을 제대로 쓰지 못했습니다. Noiton은 페이지를 서버 컴포넌트로 만들고 검색창처럼 입력을 받는 곳에만 use client를 썼습니다.', post: '/blog/dev/noiton-render' },
      { title: '한곳에 모은 유저 정보 수정', body: '프로필을 고치면 여러 화면에 바로 반영해야 하는데 수정 코드가 컴포넌트마다 흩어져 있었습니다. DB, 세션, 전역 상태를 차례로 갱신하는 훅 하나로 모았습니다.', post: '/blog/dev/notion-rtk' },
    ],
  },
  {
    id: 'tyle',
    tone: '#e2b4b2',
    intro: '한국어 문장으로 타자를 연습하는 서비스입니다. 오늘의 문장, 긴 글, 헌법 따라치기, 타자 게임이 있습니다. 2인 팀에서 UI 설계와 프론트엔드를 맡았고 타자 속도를 정확하게 재는 데 가장 신경 썼습니다.',
    cases: [
      {
        metric: 'CLS', before: '0.137', after: '0',
        title: '늦게 뜨는 키보드에 밀리던 화면',
        background: '새로고침할 때마다 문장 영역과 키보드가 늦게 나타나 먼저 보이던 화면이 밀렸습니다.',
        steps: [
          ['첫 시도', '키보드를 빠르게 그릴 방법만 찾았습니다.'],
          ['원인', '서버가 보낸 HTML에 두 영역의 자리가 없었습니다.'],
          ['선택', '키보드는 서버 HTML에 바로 그리고 문장 영역에는 높이가 같은 Skeleton을 먼저 보여 줍니다.'],
        ],
        results: ['늦게 떠도 밀리지 않는 첫 화면'],
        post: '/blog/dev/tyle-cls',
      },
      {
        metric: '계산 로직 테스트 커버리지', after: '100%',
        title: '글자 수로는 셀 수 없는 한글 타수',
        background: '‘맑은’은 두 글자지만 자판은 일곱 번 누릅니다. 겹받침과 이중모음까지 맞게 세는지 확인해야 했습니다.',
        steps: [
          ['원인', '계산 코드가 화면 컴포넌트에 섞여 있어 테스트하기 어려웠습니다.'],
          ['선택', '화면 없이도 검사할 수 있게 계산을 순수 함수로 떼어 냈습니다.'],
          ['검증', '입력 직후 경과 시간이 0인 경우까지 Jest로 확인했습니다.'],
        ],
        results: ['계산 로직의 모든 줄과 분기를 테스트로 확인'],
        post: '/blog/dev/tyle-test',
      },
    ],
    more: [
      { title: '빠르게 쳐도 밀리지 않는 효과음', body: 'audio 태그로 넣은 효과음은 빠르게 치면 끊기고 늦게 났습니다. Web Audio API로 바꿔 효과음을 미리 디코딩해 두고 키를 누를 때마다 새로 재생합니다.', post: '/blog/dev/next-sidepj' },
      { title: '입력이 바뀔 때만 하는 계산', body: '타수를 0.1초마다 갱신하면서 글이 길수록 무거워지는 자모 분리까지 매번 다시 했습니다. 이제 입력이 바뀔 때만 자모를 분리하고 그 사이에는 앞의 값을 다시 씁니다.', post: '/blog/dev/tyle-performance' },
      { title: '문장이 끝나는 곳에서 나누는 줄', body: '소설을 길이로만 잘랐더니 문장 중간에서 줄이 끊겼습니다. 문장이 끝나는 곳에서 먼저 나누고 너무 긴 문장만 길이로 한 번 더 자릅니다.', post: '/blog/dev/tyle-lookbehind' },
      { title: 'Swagger로 옮긴 API 명세', body: '노션에 적어 둔 API 명세가 자주 바뀌었습니다. 명세를 Swagger로 옮기고 백엔드 팀원과 같은 문서를 보며 연동했습니다.' },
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
