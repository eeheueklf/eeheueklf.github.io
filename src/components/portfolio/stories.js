// /about(포트폴리오)에서 들려주는 이야기. 이름·링크·기간·스택은 이력서와 같은 about/content.jsx 에서 가져오고, 여기에는 이야기만 둔다.
// 수치를 고칠 때는 이력서의 같은 수치도 함께 고친다.
import { AI_AUTOMATION, PROJECTS } from '@/src/components/about/content.jsx';

export const CLAIM = '잘 돌아가는 것 같아도, 일단 재 봅니다.';
export const INTRO = '재 보면 처음 짐작이 틀릴 때가 많았습니다. 그래서 고치기 전에 재고, 고친 뒤에 같은 지표로 다시 잽니다. 그렇게 고쳐 온 게임 유틸리티 사이트에 5개월간 누적 3.8만\u00a0명이 다녀갔습니다.';

// tone: 화면 뒤에 까는 색 (그 서비스에서 쓰는 색)
// cases: metric 에서 before → after. learned: 그 일로 남은 생각 한 줄
const STORIES = [
  {
    id: 'ddingtown',
    tone: '#2f4a9c',
    intro: '게임에서 곡괭이 하나 사려는데 시세를 한눈에 볼 곳이 없어 만들었습니다. 지금은 조합 계산기, 시세, 수익 영수증까지 제공하고, 기획부터 문의 응대까지 혼자 합니다.',
    cases: [
      {
        metric: '최적값 일치율', before: '11.2%', after: '100%',
        title: '거의 맞던 계산기를 항상 맞게',
        body: '평소에는 잘 돌아가는 것 같았는데, 무작위 1,000건을 실제 최적값과 비교하니 11.2%만 맞았습니다. 예외를 덧붙이던 방식을 버리고 규칙 전체를 식(MILP)으로 옮겨 풀었습니다.',
        learned: '얼마나 틀리는지는 비교해 보기 전까지 몰랐습니다.',
        post: '/blog/dev/ddingtown-calculator-ilp',
      },
      {
        metric: '월 Edge Request', before: '300만 건', after: '39만 건',
        title: '멈춘 사이트의 진짜 원인 찾기',
        body: '무료 한도를 넘겨 사이트가 멈췄습니다. 처음에는 페이지 미리 불러오기와 새벽 시세 조회를 의심했지만, 원인은 이미지 파일마다 세어지던 요청이었습니다. 이미지를 Cloudflare R2로 옮겼습니다.',
        learned: '요금제를 올리는 대신 원인을 찾아, 지금도 무료로 운영합니다.',
        post: '/blog/dev/vercel-next-image',
      },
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
        body: '이미지 우선순위부터 조정했지만, 5번씩 재 보니 6ms 차이로 측정 편차 안이었습니다. 요청을 다시 보니 폰트 3개가 전송량의 76%를 먼저 차지하고 있어 시스템 폰트와 SVG 로고로 바꿨습니다.',
        learned: '수치가 안 움직이면 가설이 틀린 것으로 보고 다시 찾습니다.',
        post: '/blog/dev/noiton-lcp',
      },
      {
        metric: 'Google 색인', after: '91개',
        title: '카테고리도 검색에 나오게',
        body: '카테고리를 쿼리스트링으로만 구분하던 것을 고정 주소로 바꾸고, sitemap과 브레드크럼으로 연결했습니다. 카테고리 페이지 91개가 검색에 색인됐습니다.',
      },
    ],
  },
  {
    id: 'tyle',
    tone: '#e2b4b2',
    intro: '한국어 문장으로 타자를 연습하는 서비스입니다. 타자 속도를 정확하게 재는 데 가장 신경 썼습니다.',
    cases: [
      {
        metric: 'CLS', before: '0.137', after: '0',
        title: '빨리 그리는 대신 자리부터 잡기',
        body: '키보드가 0.5초쯤 늦게 나타나면서 문장과 입력창이 밀렸습니다. 키보드는 서버 HTML로, 문장 영역은 같은 높이의 Skeleton으로 자리를 먼저 잡았습니다.',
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
  },
];

const MORE = [
  { id: 'mars', line: 'Claude Code로 일한 시간을 달력에 채워 주는 데스크톱 위젯. 제가 쓰려고 만들어 설치 파일로 공유합니다.' },
  { id: 'ddingtown-ops', icon: '/img/apps/ddingtown.svg', line: 'AI로 돌려 보며 규칙을 정한 뒤, 매번 판단할 필요가 없어진 일은 코드로 옮겼습니다. 인증 86건, 배너 49개를 처리했습니다.' },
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
