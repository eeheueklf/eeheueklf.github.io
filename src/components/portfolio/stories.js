// /about(포트폴리오)에서 들려주는 이야기. 이름·링크·기간·스택은 이력서와 같은 about/content.jsx 에서 가져오고, 여기에는 이야기만 둔다.
// 수치를 고칠 때는 이력서의 같은 수치도 함께 고친다.
import { AI_AUTOMATION, PROJECTS } from '@/src/components/about/content.jsx';

export const CLAIM = '문제가 생기면 원인부터 확인합니다.';
export const INTRO = '사이트가 멈추거나 화면이 느려졌을 때, 원인은 처음 예상한 곳과 달랐습니다. 띵타운을 운영하며 지표와 요청을 확인해 원인을 찾고, 수정 후 같은 기준으로 개선 여부를 확인해 왔습니다. 띵타운은 혼자 기획하고 개발해 운영하는 게임 유틸리티 사이트로, 5개월 동안 3.8만\u00a0명이 방문했습니다.';

// tone: 화면 뒤에 까는 색 (그 서비스에서 쓰는 색)
// facts: 쓰는 사람에 관한 수치. metrics: 크게 보여 줄 결과 두 개.
// items: 한 일을 한 줄씩. [글자](글 주소)는 블로그 글 링크가 된다
const STORIES = [
  {
    id: 'ddingtown',
    tone: '#2f4a9c',
    intro: '게임 재료의 시세를 한눈에 보기 어려워 직접 만든 사이트입니다. 조합 계산기와 시세 정보, 수익 영수증을 제공하며 기획부터 문의 응대까지 혼자 맡고 있습니다.',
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
      '계산기가 실제로 만들 수 없는 조합을 추천한다는 제보를 받았습니다. [제작 규칙을 계산 조건에 반영하도록 혼합정수선형계획법(MILP)으로 다시 설계](ddingtown-calculator-ilp)해, 무작위 입력 1,000건에서 실행할 수 없는 계획을 89건에서 0건으로 줄였습니다.',
      '무료 한도의 세 배가 넘는 요청으로 사이트가 멈췄습니다. Vercel Observability에서 이미지 요청이 주된 원인임을 확인하고 [이미지를 Cloudflare R2로 옮겨](vercel-next-image) 무료 요금제에서 운영을 이어갔습니다.',
      '사용자가 자기 신청을 승인할 수 있는 권한 문제가 있었습니다. Supabase RLS로 관리자만 승인할 수 있게 하고, 디스코드 알림은 서버에서 보내도록 바꿨습니다.',
      '연속 입력을 한 번에 저장하려고 1.5초를 기다리는데, 그 사이 페이지를 닫으면 내용이 사라질 수 있었습니다. 페이지를 닫아도 요청이 전송되도록 keepalive를 적용했습니다.',
      '마우스에 의존하던 상단 메뉴를 휴대폰에서 쓰기 어려워 하단 탭과 바텀 시트로 바꿨습니다.',
      '테스트를 통과한 AI 리팩터링 PR을 직접 검토해 실수 7개를 찾았습니다. 이후 AI 작업이 끝나면 변경 파일을 확인하는 단계를 추가했습니다.',
    ],
    chart: true,
    shot: { src: '/img/portfolio/ddingtown-mobile-menu.webp', width: 560, height: 809, alt: '휴대폰에서 해양 메뉴를 바텀 시트로 연 화면' },
  },
  {
    id: 'noiton',
    tone: '#dcbf95',
    intro: '노션 템플릿을 카테고리별로 찾고, 직접 올리거나 좋아요로 저장하는 서비스입니다.',
    metrics: [
      { name: '모바일 LCP', before: '6.6초', after: '1.7초' },
      { name: 'Google 색인 페이지', after: '91개' },
    ],
    items: [
      '이미지 우선순위를 바꿔도 모바일 LCP가 개선되지 않아 네트워크 요청을 다시 확인했습니다. [이미지보다 먼저 내려오던 폰트 3개를 시스템 폰트와 SVG 로고로 바꿔](noiton-lcp), 전송량의 76%를 차지하던 요청을 제거했습니다.',
      '쿼리스트링으로만 구분하던 카테고리에 고정 주소를 만들고 sitemap과 브레드크럼을 연결해 카테고리 페이지 91개가 Google에 색인되도록 했습니다.',
      '카드마다 보내던 좋아요 조회를 ID 목록 조회 한 번으로 줄였습니다. 좋아요는 화면에 먼저 반영하고 요청이 실패하면 되돌리도록 했습니다.',
      '목록을 열 때마다 계산하던 좋아요 수와 인기순 점수를 DB 트리거로 미리 계산해 정렬에 사용했습니다.',
      '[페이지는 서버 컴포넌트로 두고 사용자 입력이 필요한 곳에만 use client를 적용](noiton-render)했습니다.',
      '여러 컴포넌트에 나뉘어 있던 유저 정보 수정 로직을 [DB, 세션, 전역 상태 순서로 갱신하는 훅 하나로](notion-rtk) 합쳤습니다.',
    ],
  },
  {
    id: 'tyle',
    tone: '#e2b4b2',
    intro: '한국어 문장을 따라 치며 연습하는 서비스입니다. 2인 팀에서 UI 설계와 프론트엔드를 맡았습니다.',
    metrics: [
      { name: 'CLS', before: '0.137', after: '0' },
      { name: '타수 계산 로직 테스트 커버리지', after: '100%' },
    ],
    items: [
      '문장 영역과 키보드가 늦게 나타나며 화면을 밀어내는 문제를 줄이기 위해, [서버 HTML과 같은 높이의 Skeleton으로 자리를 먼저 확보](tyle-cls)했습니다.',
      '한글 타수 계산이 맞는지 확인하려고 [계산 로직을 순수 함수로 분리하고, 겹받침·이중모음·경과 시간 0을 포함해 Jest 테스트를 작성](tyle-test)했습니다.',
      '빠른 입력에서 끊기던 효과음을 [Web Audio API로 바꾸고 미리 디코딩해 키 입력마다 재생](next-sidepj)하도록 했습니다.',
      '0.1초마다 반복하던 자모 분리를 [입력이 바뀔 때만 실행하도록](tyle-performance) 바꿨습니다.',
      '소설 문장이 중간에서 끊기지 않도록 [문장 끝을 기준으로 줄을 나누는 정규식](tyle-lookbehind)을 적용했습니다.',
      '자주 바뀌던 API 명세를 Swagger로 옮겨 백엔드 팀원과 같은 문서를 보며 연동했습니다.',
    ],
  },
];

const MORE = [
  { id: 'mars', line: 'Claude Code 작업 시간을 달력에 기록하는 데스크톱 위젯입니다. 기능 수정 후 기존 동작을 확인할 수 있도록 핵심 로직에 테스트 86개를 작성했습니다.', image: { src: '/img/portfolio/mars-calendar.webp', width: 1600, height: 813, alt: '날짜마다 작업 시간과 작업 수가 채워진 MARS 월간 달력. 개인 일정은 가렸습니다' } },
  { id: 'ddingtown-ops', icon: '/img/apps/ddingtown.svg', line: '띵타운 유저 인증을 홈 배너로 만드는 과정을 자동화했습니다. 분류 기준을 먼저 정한 뒤 반복 작업은 Figma 플러그인으로 옮겼고, 인증 86건을 배너 49개로 만들었습니다. 승인과 최종 검수는 직접 했습니다.', image: { src: '/img/portfolio/ddingtown-banner.webp', width: 505, height: 216, alt: '유저 캐릭터 세 명과 한마디가 들어간 띵타운 홈 배너' } },
  { id: 'hirilog', line: '개발 기록과 공부 노트를 모아 둔 블로그입니다. 홈 화면의 서류철 UI도 직접 만들었습니다.' },
  { id: 'donggae', line: '동국대 개발자 팀 모집 커뮤니티입니다. 5인 팀에서 프론트엔드를 맡아 API 18개의 명세를 백엔드 팀원과 맞췄습니다.' },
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
