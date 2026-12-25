// /about(포트폴리오)에서 들려주는 이야기. 이름·링크·기간·스택은 이력서와 같은 about/content.jsx 에서 가져오고, 여기에는 이야기만 둔다.
// 수치를 고칠 때는 이력서의 같은 수치도 함께 고친다.
import { AI_AUTOMATION, PROJECTS } from '@/src/components/about/content.jsx';

export const CLAIM = '잘 돌아가는 것 같아도, 일단 재 봅니다.';
export const INTRO = '재 보면 처음 짐작이 틀릴 때가 많았습니다. 그래서 고치기 전에 재고, 고친 뒤에 같은 지표로 다시 잽니다. 그렇게 고쳐 온 게임 유틸리티 사이트에 5개월간 누적 3.8만\u00a0명이 다녀갔습니다.';

// tone: 화면 뒤에 까는 색 (그 서비스에서 쓰는 색)
// facts: 쓰는 사람에 관한 수치. cases: metric 에서 before → after, learned 는 그 일로 남은 생각 한 줄. more: 수치 없이 짧게 적는 일
const STORIES = [
  {
    id: 'ddingtown',
    tone: '#2f4a9c',
    intro: '게임에서 곡괭이 하나 사려는데 시세를 한눈에 볼 곳이 없어 만들었습니다. 지금은 조합 계산기, 시세, 수익 영수증까지 제공하고, 기획과 디자인부터 운영, 문의 응대까지 혼자 합니다.',
    facts: [
      ['5개월 누적 방문자', '3.8만 명'],
      ['최고 DAU', '778명'],
      ['반영한 유저 제안', '35건 이상'],
      ['유저가 제보한 시세', '375건'],
    ],
    cases: [
      {
        metric: '최적값 일치율', before: '11.2%', after: '100%',
        title: '거의 맞던 계산기를 항상 맞게',
        body: '“만들 수 없는 걸 만들라고 한다”는 제보가 들어왔습니다. 무작위 1,000건으로 재 보니 89건은 실행할 수 없는 계획이었고, 최적값을 맞힌 건 11.2%\u2060뿐이었습니다. 예외를 더 붙이는 대신 제작 규칙을 제약 조건으로 둔 식(MILP)으로 다시 풀어, 실행할 수 없는 계획도 0건이 됐습니다.',
        learned: '얼마나 틀리는지는 비교해 보기 전까지 몰랐습니다.',
        post: '/blog/dev/ddingtown-calculator-ilp',
      },
      {
        metric: '월 Edge Request', before: '300만 건', after: '39만 건',
        title: '멈춘 사이트의 진짜 원인 찾기',
        body: '무료 한도의 세 배를 넘겨 사이트가 멈췄습니다. 크롤러와 페이지 미리 불러오기부터 의심해 막았지만, 요청 기록을 보니 주된 원인은 이미지였습니다. 이미지를 Cloudflare R2로 옮겨 Vercel을 거치지 않게 했습니다.',
        learned: '요금제를 올리는 대신 원인을 찾아, 지금도 무료로 운영합니다.',
        post: '/blog/dev/vercel-next-image',
      },
    ],
    more: [
      { title: '신청자가 스스로 승인할 수 있던 문제', body: '인증 흐름을 점검하다가 신청자가 승인 상태를 직접 바꿀 수 있고, 디스코드 알림 주소도 노출된 것을 찾았습니다. 승인은 Supabase RLS로 관리자만 하게 막고, 알림은 서버에서 보내도록 옮겼습니다.' },
      { title: '마지막 변경까지 저장하기', body: '연속 입력은 1.5초 기다렸다가 한 번에 저장합니다. 그 사이 페이지를 떠나면 마지막 변경이 사라져서, 떠나는 순간 keepalive 요청으로 바로 보내게 했습니다.' },
      { title: '휴대폰에서도 쓰기 편하게', body: '호버로 열던 상단 메뉴는 터치 화면에서 불편했습니다. 휴대폰에서는 직업 탭을 화면 아래에 두고, 하위 메뉴는 바텀 시트로 열리게 나눴습니다.' },
      { title: 'AI가 짠 코드도 확인하기', body: 'PR마다 타입 검사, lint, 테스트, 빌드를 돌립니다. 테스트를 통과한 AI 리팩터링도 직접 검토해 실수 7개를 찾았고, 그 뒤로 바뀐 파일을 보여 주는 확인 단계를 더했습니다.' },
    ],
  },
  {
    id: 'noiton',
    tone: '#dcbf95',
    intro: '노션 템플릿을 카테고리별로 찾아보고, 직접 올리거나 좋아요로 모아 둘 수 있습니다.',
    cases: [
      {
        metric: '모바일 LCP', before: '6.6초', after: '1.7초',
        title: '빨라지지 않는 이유 찾기',
        body: '처음 18.2초이던 것을 이미지와 폰트 용량을 줄여 6.6초까지 낮췄지만, 목표인 2.5초에는 못 미쳤습니다. 이미지 우선순위를 더 조정해도 6ms 차이뿐이었습니다. 요청을 다시 보니 폰트 3개가 전송량의 76%를 먼저 차지하고 있어 시스템 폰트와 SVG 로고로 바꿨습니다.',
        learned: '수치가 안 움직이면 가설이 틀린 것으로 보고 다시 찾습니다.',
        post: '/blog/dev/noiton-lcp',
      },
      {
        metric: 'Google 색인', after: '91개',
        title: '카테고리도 검색에 나오게',
        body: '카테고리를 쿼리스트링으로만 구분하던 것을 고정 주소로 바꾸고, sitemap과 브레드크럼으로 연결했습니다. 카테고리 페이지 91개가 검색에 색인됐습니다.',
      },
    ],
    more: [
      { title: '좋아요를 누르면 바로 반영', body: '서버 응답을 기다리지 않고 화면에 먼저 반영하고, 실패하면 되돌립니다. 카드마다 보내던 좋아요 조회는 목록 한 번으로 합쳤습니다.' },
      { title: '인기순은 미리 계산해 두기', body: '목록을 열 때마다 좋아요를 세지 않도록, DB 트리거가 좋아요 수와 인기순 점수를 바뀔 때마다 갱신합니다. 목록은 컬럼 하나로 정렬합니다.' },
      { title: '필요한 곳만 클라이언트로', body: 'TYLE에서는 거의 모든 화면에 use client를 붙였습니다. 이번에는 페이지를 서버 컴포넌트로 두고, 검색창처럼 입력이 있는 부분만 클라이언트로 나눴습니다.', post: '/blog/dev/noiton-render' },
      { title: '유저 정보는 한 순서로 바꾸기', body: '유저 정보를 고치는 코드가 여러 컴포넌트에 흩어져 있었습니다. DB, 세션, 전역 상태 순서로 갱신하는 훅 하나로 모았습니다.', post: '/blog/dev/notion-rtk' },
    ],
  },
  {
    id: 'tyle',
    tone: '#e2b4b2',
    intro: '한국어 문장으로 타자를 연습하는 서비스입니다. 오늘의 문장, 긴 글, 헌법 따라치기, 타자 게임이 있습니다. 2인 팀에서 UI 설계와 프론트엔드를 맡았고, 타자 속도를 정확하게 재는 데 가장 신경 썼습니다.',
    cases: [
      {
        metric: 'CLS', before: '0.137', after: '0',
        title: '빨리 그리는 대신 자리부터 잡기',
        body: '문장 영역과 키보드가 늦게 나타나면서 먼저 보이던 화면이 밀렸습니다. 서버가 보낸 HTML에 두 영역의 자리가 없었기 때문입니다. 키보드는 서버 HTML에 바로 그리고, 문장 영역은 같은 높이의 Skeleton으로 자리를 잡았습니다.',
        learned: '빨리 그릴 방법만 찾다가, 자리만 잡아도 된다는 걸 알았습니다.',
        post: '/blog/dev/tyle-cls',
      },
      {
        metric: '계산 로직 테스트 커버리지', after: '100%',
        title: '한글 타수를 정확하게 세기',
        body: '‘맑은’은 두 글자지만 자판은 일곱 번 누릅니다. 겹받침과 이중모음까지 맞게 세는지 보려고, 계산을 화면에서 떼어 내 Jest로 모든 줄과 분기를 검사했습니다.',
        learned: '테스트가 통과하고 나서야 제 코드를 믿게 됐습니다.',
        post: '/blog/dev/tyle-test',
      },
    ],
    more: [
      { title: '빠르게 쳐도 밀리지 않는 소리', body: 'audio 태그는 빠르게 치면 소리가 끊기고 늦었습니다. Web Audio API로 효과음을 미리 디코딩해 두고, 키를 누를 때마다 새로 재생하게 바꿨습니다.', post: '/blog/dev/next-sidepj' },
      { title: '입력이 없을 때는 계산도 쉬기', body: '0.1초마다 타수를 갱신할 때 무거운 자모 분리까지 반복되고 있었습니다. 입력이 바뀔 때만 계산하고, 그 사이에는 앞의 값을 다시 씁니다.', post: '/blog/dev/tyle-performance' },
      { title: '문장이 끝나는 곳에서 줄 나누기', body: '소설을 길이로만 자르면 문장 중간에서 줄이 끊겼습니다. 문장이 끝나는 곳을 먼저 찾아 나누고, 너무 긴 문장만 한 번 더 자릅니다.', post: '/blog/dev/tyle-lookbehind' },
      { title: '같은 명세를 보고 연동하기', body: '자주 바뀌던 API 명세를 노션에서 Swagger로 옮겨, 백엔드 팀원과 같은 기준을 보며 연동했습니다.' },
    ],
  },
];

const MORE = [
  { id: 'mars', line: 'Claude Code로 일한 시간을 달력에 채워 주는 데스크톱 위젯. AI로 자주 고쳐도 기존 기능이 깨지지 않게 핵심 로직에 테스트 86개를 두었습니다.' },
  { id: 'ddingtown-ops', icon: '/img/apps/ddingtown.svg', line: 'AI로 돌려 보며 규칙을 정한 뒤, 매번 판단할 필요가 없어진 일은 코드로 옮겼습니다. 승인과 마지막 검수만 직접 하며 인증 86건, 배너 49개를 처리했습니다.' },
  { id: 'hirilog', line: '개발기와 공부 노트를 모아 두는 이 블로그. 홈의 서류철도 직접 만들었습니다.' },
  { id: 'donggae', line: '동국대 개발자 팀 모집 커뮤니티. 5인 팀에서 프론트엔드를 맡아 API 18개의 명세를 백엔드와 맞췄습니다.' },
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
