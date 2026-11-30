import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import { useCallback, useEffect, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

import styles from './index.module.css';

/*
 * /about 실험판.
 * - lery.day: 한 줄 정체성, 짧은 섹션 이름, 640px 1단 레이아웃
 * - junghyeonsu.com/portfolio: 결과물 가로 레일(evidence rail), 프로젝트 → 관련 글 연결
 * 소개·방식은 문장형(합니다체), 프로젝트 불릿은 명사형 종결을 유지한다.
 */

const CAL_COLORS = ['var(--cal-0)', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
const TYPE_LABEL = { notice: '공지', update: '업데이트' };

function ProjectUpdateCard() {
  const [notices, setNotices] = useState([]);
  useEffect(() => {
    fetch('https://ddingtown.vercel.app/api/notices')
      .then(r => r.json())
      .then(data => setNotices(data.slice(0, 3)))
      .catch(() => {});
  }, []);
  return (
    <div className={styles.statusCard}>
      <span className={styles.statusTitle}>띵타운 업데이트</span>
      {notices.length === 0 ? (
        <span className={styles.statusEmpty}>불러오는 중...</span>
      ) : (
        notices.map(n => (
          <div key={n.id} className={styles.updateItem}>
            <span className={styles.updateMeta}>
              {TYPE_LABEL[n.type] ?? n.type} · {n.date}
            </span>
            <span className={styles.updateTitle}>{n.title}</span>
          </div>
        ))
      )}
    </div>
  );
}

function GitHubMiniCalendar() {
  const [data, setData] = useState([]);
  useEffect(() => {
    fetch('https://github-contributions-api.jogruber.de/v4/eeheueklf?y=last')
      .then(r => r.json())
      .then(json => setData(json.contributions.slice(-14)))
      .catch(() => {});
  }, []);
  if (!data.length) return null;
  const total = data.reduce((sum, d) => sum + d.count, 0);
  return (
    <div className={styles.statusCard}>
      <span className={styles.statusTitle}>최근 2주</span>
      <div className={styles.gridCal}>
        {data.map((d, i) => (
          <div
            key={i}
            title={`${d.date}: ${d.count}`}
            className={styles.gridCell}
            style={{ backgroundColor: CAL_COLORS[d.level] }}
          />
        ))}
      </div>
      <span className={styles.statusFoot}>GitHub 기여 {total}회</span>
    </div>
  );
}

const VALUES = [
  {
    heading: '유저가 자주 쓰는 곳부터 고칩니다.',
    items: [
      '메뉴를 세 번씩 거쳐 같은 페이지로 가는 유저가 있었고 직업마다 주로 가는 페이지도 달랐습니다. 그래서 주요 기능인 계산기를 첫 칸에 고정하고 즐겨찾기 → 최근 방문 → 직업별 기본값 순으로 채우는 Quick Access 패널을 만들었습니다. 지금은 로그인 유저의 약 40%가 씁니다.',
      '성능은 Lighthouse와 Vercel Observability로 먼저 재고 고치고, 고친 뒤 같은 지표로 다시 잽니다.',
      '혼자 운영하면서 받은 피드백 35건 이상을 서비스에 반영했습니다.',
    ],
  },
  {
    heading: '반복되거나 틀리는 일은 방식을 바꿉니다.',
    items: [
      '인증 신청은 시간과 상관없이 들어오기 때문에, 명예의 전당 인증 신청이 등록되면 바로 Discord로 알림이 오게 해 어드민 페이지를 계속 열어 두지 않아도 되게 했습니다.',
      "3티어 재고가 많을 때 계산이 틀린다는 제보가 여러 번 들어와 휴리스틱과 Cramer's Rule을 거쳐 ILP로 다시 설계했고 brute force 참조 구현과 1,000개 케이스로 결과를 확인했습니다.",
    ],
  },
];

/*
 * evidence: 프로젝트 아래 가로 레일에 들어가는 결과물.
 *   { type: 'shot', src, alt, caption }  화면 캡처, 누르면 크게 보기
 *   { type: 'post', to, title, kind, date } 사이트 안 글로 이동
 * 캡처는 static/img/resume/ 에 1200×744 webp로 넣고 여기에 한 줄 추가하면 된다.
 */
const PROJECTS = [
  {
    slug: 'ddingtown',
    name: '띵타운',
    logo: '/img/resume/ddingtown.png',
    sub: '개인 프로젝트 (기획/개발/운영) · 2026. 05 – 운영 중',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'TailwindCSS', 'Vercel', 'Cloudflare CDN', 'Discord OAuth 2.0'],
    desc: '띵타이쿤 플레이어를 위한 유틸리티·커뮤니티 사이트를 혼자 기획·개발·운영합니다. 하루 평균 400명이 방문하고, 유저 피드백 35건 이상을 받아 반영했습니다.',
    evidence: [
      { type: 'shot', src: '/img/resume/ddingtown-calculator.webp', alt: '띵타운 연금 계산기 화면', caption: '연금 계산기' },
      { type: 'post', to: '/blog/ddingtown-growth', title: '🏘️띵타운 개발기! (사이드프로젝트)', kind: '블로그', date: '2026. 09' },
      { type: 'post', to: '/blog/vercel-next-image', title: '사이드 프로젝트 서버가 멈춘 날 / 해결!', kind: '블로그', date: '2026. 09' },
    ],
    blocks: [
      {
        heading: '계산 방식을 직접 검증하며 두 번 다시 설계했습니다.',
        items: [
          <>타 서비스 계산기가 입력값이 늘수록 10분 이상 걸리는 문제를 Ruin &amp; Recreate 휴리스틱으로 개선했으나, 무작위로 해를 부수고 다시 만드는 방식이라 실행마다 결과가 달라짐</>,
          "선형계획법의 꼭짓점을 Cramer's Rule로 직접 계산해 결과를 고정했지만 1,000개 케이스로 검증하니 정수 조건을 반영하지 못해 최적해는 11%, 약 9%는 재료가 부족해 실제로 만들 수 없는 결과",
          <>생산 계획 문제와 같은 형태라는 점에 착안해 <b>정수 선형계획법(ILP)으로 재설계, 최적해 비율 11% → 100%</b>. javascript-lp-solver로 브라우저에서 평균 약 1ms 안에 계산</>,
        ],
      },
      {
        heading: 'Edge Request가 한도를 넘긴 원인을 찾아 고쳤습니다.',
        items: [
          'Edge Request가 월 300만 건으로 Vercel 무료 한도(100만 건)의 3배를 넘겨 서비스가 일시 정지됨. 한 달은 Pro 플랜으로 버텼지만 유저가 늘수록 같은 일이 반복될 거라 보고 원인을 고치기로 함',
          'Vercel Observability로 요청을 추적해 겹치던 robots.txt를 지우고, 링크 대부분(44개 중 42개)의 prefetch를 끔',
          <>주 원인은 Vercel이 직접 내보내던 정적 이미지 파일 요청. 이미지를 <b>Cloudflare R2 + CDN으로 옮겨 Edge Request를 월 300만 → 50만 건(약 87%)</b>으로 줄이고 이후 무료 플랜 한도 안에서 운영</>,
        ],
      },
      {
        heading: '로그인 정보를 한 곳에서 관리해 앱 전체가 함께 쓰게 했습니다.',
        items: [
          <><code>useUser</code> 훅 하나로 세션 조회와 프로필 수정 5종(마크 ID·한글 닉네임·마을 이름·공개 여부·주력 직업)을 묶고 React Query(<code>staleTime</code> 30분)로 26곳이 같은 캐시를 공유</>,
          '프로필을 고치거나 로그아웃하면 캐시를 바로 갱신',
          <>로그인 정보를 불러올 때 <code>auth.getUser</code>와 <code>profiles upsert</code>를 한 흐름으로 묶어 프로필이 없는 유저가 생기지 않게 함</>,
        ],
      },
      {
        heading: '유저가 매번 반복하던 수고를 덜어냈습니다.',
        items: [
          '스킬트리 설정은 항상 기기에 저장하고, 로그인하면 DB와 동기화해 다른 기기에서도 이어 쓰게 함 (값이 다르면 DB 우선)',
          '스킬을 연달아 골라도 저장 요청은 1500ms Debounce로 한 번만 보내고 그사이 페이지를 떠나면(pagehide·탭 전환·언마운트) keepalive 요청으로 마저 저장',
          <>메뉴를 거치지 않고 자주 쓰는 페이지로 바로 가도록 즐겨찾기 → 최근 방문 → 직업별 기본값 순으로 슬롯을 채우는 Quick Access 패널 구현, <b>로그인 유저의 약 40%가 사용</b> (Amplitude)</>,
        ],
      },
      {
        heading: '혼자서도 신청을 놓치지 않게 알림과 승인 흐름을 만들었습니다.',
        items: [
          <>유저가 도구 강화 정보를 등록하면 등록 직후 Discord Webhook으로 알림이 와서 사이트를 계속 지켜보지 않고도 <b>누적 357건 처리</b></>,
          '반려할 때는 사유 3개 중 하나를 고르거나 직접 입력하게 해 유저가 사유를 보고 고쳐 다시 신청할 수 있게 함',
        ],
      },
    ],
    links: [{ label: 'Demo', href: 'https://ddingtown.vercel.app/' }],
  },
  {
    slug: 'noiton',
    name: 'Noiton',
    logo: '/img/resume/noiton.png',
    sub: '개인 프로젝트 · 2026. 01 – 2026. 03',
    stack: ['Next.js', 'TypeScript', 'TailwindCSS', 'Supabase'],
    desc: '노션 템플릿을 공유하고 카테고리별로 찾아보는 서비스를 혼자 기획·개발했습니다. 느린 첫 화면과, 카테고리를 타고 들어가다 길을 잃는 문제를 주로 다뤘습니다.',
    evidence: [
      { type: 'shot', src: '/img/resume/noiton-home.webp', alt: '노션 템플릿 공유 서비스 Noiton 메인 화면', caption: '메인 화면' },
      { type: 'post', to: '/docs/dev/noiton-lcp', title: 'LCP가 18.2초면 이미 사용자는 떠났다.', kind: '개발 기록', date: '2026. 04' },
      { type: 'post', to: '/docs/dev/noiton-render', title: '한번 깨지고 다시 다진 Next.js', kind: '개발 기록', date: '2026. 04' },
    ],
    blocks: [
      {
        heading: '느린 첫 화면을 원인별로 나눠 줄였습니다.',
        items: [
          '메인 페이지에서 템플릿 썸네일과 배너가 한꺼번에 로드되며 LCP가 모바일 18.2초, 데스크톱 3.0초 (Lighthouse)',
          '썸네일·배너에 priority를 주고 sizes·quality로 이미지 용량을 줄였으며 폰트는 TTF → WOFF2로 변환',
          <><b>LCP 모바일 18.2s → 6.6s(약 64%), 데스크톱 3.0s → 1.1s(약 63%)</b></>,
        ],
      },
      {
        heading: '첫 화면 데이터를 서버 컴포넌트에서 불러오게 했습니다.',
        items: [
          '템플릿 목록·카테고리 조회는 서버 컴포넌트에서 처리해 첫 HTML에 데이터를 담아 보냄',
          '좋아요·업로드·프로필 수정처럼 사용자가 직접 하는 동작은 브라우저 Supabase 클라이언트로 처리',
          'Google 로그인은 NextAuth로 서버(Route Handler)에서 처리하고, 세션은 JS에서 읽을 수 없는 httpOnly JWT 쿠키로 유지',
        ],
      },
      {
        heading: '카테고리·정렬 상태를 URL에 담아 새로고침해도 같은 화면이 나오게 했습니다.',
        items: [
          '카테고리가 깊어져도 현재 위치를 잃지 않고 새로고침·링크 공유 후에도 같은 화면이 나오도록 상태를 URL에 둠',
          <>카테고리는 <code>?category=</code> 쿼리스트링에서 경로 세그먼트(<code>/templates/[[...category]]</code>)로 옮기고 정렬만 <code>?sort=</code>에 남김. 거쳐 온 단계는 Breadcrumb으로 표시</>,
          '카테고리·필터 상태는 전역 상태 저장소 없이 URL만으로 공유 가능',
        ],
      },
      {
        heading: '실패 영향이 작은 동작에 낙관적 업데이트를 적용했습니다.',
        items: [
          <>'좋아요'처럼 실패해도 피해가 크지 않은 동작에 TanStack Query의 <code>onMutate</code>/<code>onError</code> 롤백 패턴 적용</>,
          '서버 응답을 기다리지 않고 화면이 먼저 바뀌고 실패하면 이전 값으로 되돌림. 카드별 좋아요 여부는 5분간 캐싱해 같은 카드를 다시 볼 때 재조회하지 않음',
        ],
      },
    ],
    links: [
      { label: 'GitHub', href: 'https://github.com/eeheueklf/noiton' },
      { label: 'Demo', href: 'https://noitoner.vercel.app/' },
    ],
  },
  {
    slug: 'tyle',
    name: 'TYLE',
    logo: '/img/resume/tyle.png',
    sub: '2인 프로젝트 · Frontend Developer · 2025. 08 – 2025. 10',
    stack: ['Next.js', 'TypeScript', 'TailwindCSS', 'Hangul.js', 'Web Audio API', 'Jest'],
    desc: '2인 팀에서 프론트엔드를 맡은 한국어 타자 연습 서비스입니다. 타수 계산 최적화와 테스트, 효과음, 화면 안정화를 맡았습니다.',
    evidence: [
      { type: 'shot', src: '/img/resume/tyle-typing.webp', alt: 'TYLE 타자 연습 화면', caption: '타자 연습 화면' },
      { type: 'post', to: '/docs/dev/tyle-performance', title: '타자연습에 애니메이션과 소리📣를 넣었더니 생긴 일⌨️', kind: '개발 기록', date: '2026. 04' },
      { type: 'post', to: '/docs/dev/tyle-cls', title: '[최적화] 웹 성능(CLS) 개선하기 (0 달성🥳)', kind: '개발 기록', date: '2026. 04' },
      { type: 'post', to: '/docs/dev/tyle-test', title: '구현은 순서 있어도 테스팅엔 순서 없다⚠️', kind: '개발 기록', date: '2026. 04' },
      { type: 'post', to: '/docs/dev/tyle-lookbehind', title: '타자 연습용 한 줄로 분리하는 법 Lookbehind', kind: '개발 기록', date: '2025. 09' },
      { type: 'post', to: '/blog/next-sidepj', title: 'Next.js가 함정이었던 타자 연습 프로젝트 회고', kind: '블로그', date: '2026. 04' },
    ],
    blocks: [
      {
        heading: '입력할 때마다 반복되던 자모 분리 계산을 줄였습니다.',
        items: [
          '100ms 타이머가 돌 때마다 지금까지 입력한 글 전체를 자모로 다시 분리하던 구조',
          <><code>useMemo</code>로 자모 수 계산은 입력이 바뀔 때만 하도록 캐싱하고 <code>setInterval</code>은 <code>useEffect</code> cleanup으로 연습 종료·언마운트 때 정리</>,
        ],
      },
      {
        heading: '빠르게 쳐도 소리가 밀리지 않게 했습니다.',
        items: [
          <><code>&lt;audio&gt;</code>는 요소 하나가 한 번에 한 소리만 내고 재생 시작에 지연이 있어 짧은 효과음을 빠르게 겹쳐 내면 소리가 밀림</>,
          <>효과음을 <code>AudioBuffer</code>로 미리 디코딩해 두고 키를 누를 때마다 새 <code>AudioBufferSourceNode</code>로 재생</>,
        ],
      },
      {
        heading: '키보드가 늦게 그려지며 화면이 밀리던 문제를 없앴습니다.',
        items: [
          '마운트 전에는 키보드를 그리지 않아(return null) 서버 HTML에 키보드 자리가 없었고 화면이 뜬 뒤 키보드가 끼어들며 위 내용이 밀림',
          '이 코드를 없애고 실제 키보드와 같은 높이(236px)의 Skeleton으로 자리를 먼저 확보',
          <><b>CLS 0.137 → 0 (Lighthouse)</b></>,
        ],
      },
      {
        heading: '계산 로직이 깨지지 않게 테스트로 지켰습니다.',
        items: [
          <>정확도·타수 계산을 UI에서 떼어 순수 함수로 만들고 Jest 테스트 작성. 겹받침·쌍자음·0 나누기 케이스 포함, <b>라인 커버리지 100%</b></>,
        ],
      },
      {
        heading: '협업 방식을 제안했습니다.',
        items: [
          '처음에는 API 명세를 노션에 정리했지만 API가 자주 바뀌면서 명세를 따로 물어봐야 하는 일이 생김',
          'Swagger로 명세를 관리하자고 제안해 백엔드 팀원이 문서를 작성했고 이후 명세를 따로 묻는 일이 없어짐. PR 리뷰 규칙도 제안해 팀에 적용',
        ],
      },
    ],
    links: [
      { label: 'GitHub', href: 'https://github.com/eeheueklf/typinggame' },
      { label: 'Demo', href: 'https://tyletype.vercel.app/' },
    ],
  },
];

const ACTIVITIES = [
  { title: '동국대학교 여름 종합설계 결과 발표회 최우수상', meta: '2025. 06', desc: '파인튜닝한 SigLIP 모델 기반 웹 서비스 개발' },
  { title: '동국대학교 어드벤처디자인경진대회 장려상', meta: '2021. 12', desc: '아두이노 기반 스마트 창문 제어 시스템 구현' },
  { title: 'CAPS 동국대학교 중앙 프로그래밍 동아리 회장', meta: '2021. 03 – 2022. 06', desc: '임원진을 거쳐 회장을 맡아 동아리 운영 담당' },
  { title: '시립서울청소년센터 코딩 교육 활동', meta: '2022. 06 – 2022. 08', desc: '아두이노 활용 코딩 교육 총 57시간 진행' },
];

const EDUCATION = [
  { title: '동국대학교', meta: '2021. 03 – 2026. 03', desc: '컴퓨터정보통신공학부 컴퓨터공학전공 · 학사' },
];

/* 마우스로 끌어서 가로 스크롤. 터치·트랙패드는 브라우저 기본 스크롤을 쓴다. */
function useDragScroll() {
  const ref = useRef(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });

  const onMouseDown = useCallback(e => {
    if (e.button !== 0 || !ref.current) return;
    drag.current = { active: true, moved: false, x: e.clientX, left: ref.current.scrollLeft };
    const onMove = ev => {
      const dx = ev.clientX - drag.current.x;
      if (Math.abs(dx) > 5) drag.current.moved = true;
      if (drag.current.moved) {
        ev.preventDefault();
        ref.current.scrollLeft = drag.current.left - dx;
      }
    };
    const onUp = () => {
      drag.current.active = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, []);

  // 끌기가 끝난 직후의 클릭은 링크 이동·확대로 이어지지 않게 막는다.
  const onClickCapture = useCallback(e => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  }, []);

  return { ref, onMouseDown, onClickCapture };
}

function Shot({ item, onOpen }) {
  const src = useBaseUrl(item.src);
  return (
    <button
      type="button"
      className={`${styles.railItem} ${styles.railShot}`}
      onClick={() => onOpen({ src, alt: item.alt })}
      aria-label={`${item.alt} 크게 보기`}
    >
      <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
      <span className={styles.railOverlay}>{item.caption}</span>
    </button>
  );
}

function PostCard({ item }) {
  return (
    <Link to={item.to} className={`${styles.railItem} ${styles.railPost}`} draggable={false}>
      <span className={styles.railKind}>{item.kind}</span>
      <span className={styles.railPostTitle}>{item.title}</span>
      <span className={styles.railDate}>{item.date}</span>
    </Link>
  );
}

function EvidenceRail({ name, items, onOpen }) {
  const { ref, onMouseDown, onClickCapture } = useDragScroll();
  if (!items?.length) return null;
  return (
    <div
      ref={ref}
      className={styles.rail}
      role="region"
      aria-label={`${name} 결과물과 관련 글`}
      tabIndex={0}
      onMouseDown={onMouseDown}
      onClickCapture={onClickCapture}
    >
      <div className={styles.railTrack}>
        {items.map((it, i) =>
          it.type === 'shot'
            ? <Shot key={i} item={it} onOpen={onOpen} />
            : <PostCard key={i} item={it} />
        )}
      </div>
    </div>
  );
}

function Lightbox({ image, onClose }) {
  useEffect(() => {
    if (!image) return undefined;
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [image, onClose]);
  if (!image) return null;
  return (
    <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={image.alt} onClick={onClose}>
      <img src={image.src} alt={image.alt} />
      <button type="button" className={styles.lightboxClose} onClick={onClose} aria-label="닫기">×</button>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <Heading as="h2" className={styles.sectionTitle}>{title}</Heading>
      {children}
    </section>
  );
}

function Project({ project, onOpen }) {
  const logo = useBaseUrl(project.logo);
  return (
    <article id={project.slug} className={styles.project}>
      <header className={styles.projectHead}>
        <img className={styles.projectLogo} src={logo} alt="" width={40} height={40} />
        <div>
          <h3 className={styles.projectTitle}>{project.name}</h3>
          <p className={styles.projectSub}>{project.sub}</p>
        </div>
      </header>
      <p className={styles.projectDesc}>{project.desc}</p>
      <p className={styles.stack}>{project.stack.join(' · ')}</p>

      <EvidenceRail name={project.name} items={project.evidence} onOpen={onOpen} />

      {project.blocks.map((b, i) => (
        <div key={i} className={styles.block}>
          <h4 className={styles.blockHeading}>{b.heading}</h4>
          <ul className={styles.list}>
            {b.items.map((it, j) => <li key={j}>{it}</li>)}
          </ul>
        </div>
      ))}

      {project.links?.length > 0 && (
        <p className={styles.links}>
          {project.links.map(l => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>
          ))}
        </p>
      )}
    </article>
  );
}

function ItemList({ items }) {
  return items.map(it => (
    <div key={it.title} className={styles.item}>
      <p className={styles.itemTitle}>{it.title}</p>
      <p className={styles.itemMeta}>{it.meta}</p>
      <p className={styles.itemDesc}>{it.desc}</p>
    </div>
  ));
}

export default function About1() {
  const [image, setImage] = useState(null);
  const close = useCallback(() => setImage(null), []);

  return (
    <Layout title="About" description="하유경 Portfolio">
      <Head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </Head>
      <div className={styles.root}>
        <div className={styles.container}>
          <header className={styles.hero}>
            <h1 className={styles.name}>하유경</h1>
            <p className={styles.identity}>
              프론트엔드 개발자입니다.<br />
              숫자로 재고 고친 뒤 같은 숫자로 다시 재는 걸 좋아합니다.
            </p>
            <p className={styles.intro}>게임 유틸리티 사이트 띵타운을 혼자 만들고 운영합니다.</p>
            <p className={styles.contact}>
              <a href="mailto:eeheueklf@gmail.com">Email</a>
              <a href="https://github.com/eeheueklf" target="_blank" rel="noopener noreferrer">GitHub</a>
              <Link to="/blog">Blog</Link>
            </p>
          </header>

          <div className={styles.statusRow}>
            <ProjectUpdateCard />
            <GitHubMiniCalendar />
          </div>

          <Section title="방식">
            {VALUES.map((v, i) => (
              <div key={i} className={styles.block}>
                <h3 className={styles.valueHeading}>{v.heading}</h3>
                <ul className={styles.list}>
                  {v.items.map((it, j) => <li key={j}>{it}</li>)}
                </ul>
              </div>
            ))}
          </Section>

          <Section title="만든 것">
            {PROJECTS.map(p => <Project key={p.slug} project={p} onOpen={setImage} />)}
          </Section>

          <Section title="활동">
            <ItemList items={ACTIVITIES} />
          </Section>

          <Section title="배움">
            <ItemList items={EDUCATION} />
          </Section>

          <footer className={styles.footer}>© 하유경</footer>
        </div>
      </div>
      <Lightbox image={image} onClose={close} />
    </Layout>
  );
}
