import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Heading from '@theme/Heading';
import { useEffect, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

import resumeStyles from './resume.module.css';
import styles from './index.module.css';

const CAL_COLORS = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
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
    <div className={resumeStyles.infoCard}>
      <span className={resumeStyles.infoCardTitle}>Project update</span>
      {notices.length === 0 ? (
        <span className={resumeStyles.updateLoading}>불러오는 중...</span>
      ) : (
        notices.map(n => (
          <div key={n.id} className={resumeStyles.updateItem}>
            <div className={resumeStyles.updateMeta}>
              <span className={resumeStyles.updateType}>{TYPE_LABEL[n.type] ?? n.type}</span>
              <span className={resumeStyles.updateDate}>{n.date}</span>
            </div>
            <span className={resumeStyles.updateTitle}>{n.title}</span>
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
    <div className={`${resumeStyles.infoCard} ${resumeStyles.infoCardDark}`}>
      <span className={resumeStyles.infoCardTitle}>Making Lately</span>
      <div className={resumeStyles.gridCal}>
        {data.map((d, i) => (
          <div key={i} title={`${d.date}: ${d.count}`} className={resumeStyles.gridCell} style={{ backgroundColor: CAL_COLORS[d.level] }} />
        ))}
      </div>
      <span className={resumeStyles.calFoot}>{total} contributions in the last 2 weeks</span>
    </div>
  );
}

function Ref({ href }) {
  return (
    <span className={styles.ref}>
      {' · '}
      <a href={href} target="_blank" rel="noopener noreferrer">관련 글 ↗</a>
    </span>
  );
}

const PROJECTS = [
  {
    name: '띵타운',
    image: { src: '/img/resume/ddingtown-calculator.webp', alt: '띵타운 제작 계산기 화면' },
    sub: '띵타이쿤(게임) 유틸리티·커뮤니티 사이트 · 개인 프로젝트 (기획/개발/운영) · 2026.05 - 운영 중',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Vercel', 'Cloudflare R2·CDN', 'Discord OAuth 2.0', 'Jest'],
    desc: '띵타이쿤 플레이어를 위한 계산기·커뮤니티 사이트입니다. 일 평균 400명이 방문하고, 유저 피드백 35건 이상을 기능에 반영하며 운영하고 있습니다.',
    blocks: [
      {
        heading: '결과가 맞아 보여도 검증해 계산기의 숨은 오류를 찾았습니다.',
        items: [
          '소수 해를 반올림하던 기존 방식은 게임 규칙(2개 단위 제작, 재료 공유)을 예외 처리로 덧붙일수록 오류가 늘고, 가진 재료보다 많이 쓰는 조합까지 추천함 (무작위 입력 1,000건 중 8.9%가 실행할 수 없는 계획)',
          <>게임 규칙을 제약 조건으로 넣은 정수계획법(ILP) 모델로 교체해 <b>최적해 비율 11% → 100%</b> (유저 기본 설정, 무작위 입력 1,000건)</>,
          '평균 1ms에 계산하고, 중간재 재고까지 다루는 완전탐색을 따로 만들어 1,000건 모두 결과가 같음을 검증. 이후 Jest 테스트로 고정 입력과 무작위 500건을 계속 확인',
        ],
      },
      {
        heading: '서비스가 멈춘 원인을 찾아 요청을 87% 줄였습니다.',
        items: [
          'Edge Request가 월 300만 건으로 Vercel 무료 한도(월 100만 건)를 넘겨 서비스가 일시 정지됨',
          '크롤러 차단·prefetch 정리로 1차 대응한 뒤, Vercel Observability로 남은 원인이 Vercel이 직접 내보내던 정적 이미지 파일 요청임을 찾아냄',
          <>이미지를 Cloudflare R2에 올려 Cloudflare CDN에서 제공. <b>월 300만 → 약 39만 건, 약 87% 감소</b>, 이후 무료 플랜으로 운영<Ref href="https://eeheueklf.github.io/blog/vercel-next-image" /></>,
        ],
      },
      {
        heading: '혼자서도 신청을 놓치지 않게 승인 흐름을 만들었습니다.',
        items: [
          <>게임 속 달성 기록 인증 신청의 승인 흐름을 구축해 <b>5월 이후 누적 493건 처리</b></>,
          '알림은 Next.js 서버(Route Handler)에서 Discord로 보내고, Supabase RLS로 신청은 본인만·승인과 반려는 관리자만 하도록 권한을 나눔',
          '반려할 때는 사유를 골라 남겨, 유저가 사유를 보고 고쳐 다시 신청할 수 있게 함',
          '최근 40건은 중복 확인과 홈 배너 제작(32개, Figma)을 Claude Code에 맡기고 결과만 검수',
        ],
      },
      {
        heading: '유저가 반복하던 수고를 덜었습니다.',
        items: [
          '스킬트리 저장 요청을 1500ms Debounce로 묶어 스킬을 연달아 찍어도 한 번만 저장. 대기 중에 페이지를 떠나면 마지막 변경이 사라지는 문제를 찾아, 떠나는 시점에 keepalive 요청으로 남은 변경을 저장',
          '상단 메뉴에서 찾아 들어가던 계산기를 홈에서 바로 여는 Quick Access 패널 구현. 즐겨찾기 → 최근 방문 → 주력 직업별 기본값 순으로 슬롯을 채워 첫 방문 유저에게도 빈 칸 없이 보여 줌',
        ],
      },
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/ddingtown-showcase' },
      { label: 'Demo ↗', href: 'https://ddingtown.vercel.app/' },
    ],
  },
  {
    name: 'Noiton',
    image: { src: '/img/resume/noiton-home.webp', alt: 'Noiton 메인 화면' },
    sub: '노션 템플릿 공유 서비스 · 개인 프로젝트 (기획/개발) · 2026.01 - 2026.03 (2026.12 성능 개선)',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'NextAuth', 'TanStack Query'],
    desc: '노션 템플릿을 공유하고 카테고리별로 찾아보는 서비스입니다. 느린 첫 화면과, 카테고리를 타고 들어가다 길을 잃는 문제를 주로 다뤘습니다.',
    blocks: [
      {
        heading: '측정으로 진짜 원인을 찾아 첫 화면을 빠르게 했습니다.',
        items: [
          '썸네일 이미지 priority 조정은 개선 폭이 측정 편차 안이라 원인을 다시 분석',
          'High 우선순위로 preload되는 폰트 3개(884KB, 전송량의 76%)가 LCP 이미지를 뒤로 미는 것을 찾아, 본문은 시스템 폰트로, 로고는 SVG로 교체',
          <><b>LCP 모바일 6.6s → 1.7s, 데스크톱 1.2s → 0.4s</b> (운영 사이트, Lighthouse)<Ref href="https://eeheueklf.github.io/docs/dev/noiton-lcp" /></>,
        ],
      },
      {
        heading: '검색 노출을 위해 URL 구조를 바꿨습니다.',
        items: [
          <><code>?category=</code> 쿼리스트링은 검색엔진이 카테고리 페이지를 따로 인식하기 어려움</>,
          <><code>/templates/a/b/c</code> 경로로 다단계 카테고리를 표현하고, 서버 컴포넌트가 경로를 읽어 목록과 브레드크럼을 HTML로 그림</>,
          'sitemap·JSON-LD·OG 메타를 함께 추가',
        ],
      },
      {
        heading: "'좋아요'를 빠르고 가볍게 바꿨습니다.",
        items: [
          '토글에 TanStack Query 낙관적 업데이트 적용. 실패해도 데이터 손실이 없는 동작이라 즉시 반영하고, 실패 시 이전 값으로 롤백',
          '카드마다 좋아요 여부를 조회하던 방식(카드 N개 → 요청 N번)을, 좋아요한 id 목록을 한 번 받아 모든 카드가 공유하도록 변경',
        ],
      },
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/noiton' },
      { label: 'Demo ↗', href: 'https://noitoner.vercel.app/' },
    ],
  },
  {
    name: 'TYLE',
    image: { src: '/img/resume/tyle-typing.webp', alt: 'TYLE 타자 연습 화면' },
    sub: '한국어 타자 연습 플랫폼 · 2인 팀 프로젝트 (Frontend) · 2025.08 - 2025.10',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Styled-components', 'Hangul.js', 'Web Audio API', 'Jest'],
    desc: '타수와 정확도를 실시간으로 측정해 보여 주는 한국어 타자 연습 서비스입니다. 2인 팀에서 프론트엔드를 맡았습니다.',
    blocks: [
      {
        heading: '키보드가 늦게 그려지며 화면이 밀리던 문제를 없앴습니다.',
        items: [
          <>마운트 전에는 키보드를 그리지 않아(<code>return null</code>) 서버 HTML에 키보드 자리가 없었고, 화면이 뜬 뒤 키보드가 끼어들며 위 내용이 밀림</>,
          <>이 코드를 없애고 실제 키보드와 같은 높이(236px)의 Skeleton으로 자리를 먼저 확보해 <b>CLS 0.137 → 0</b> (Lighthouse)</>,
        ],
      },
      {
        heading: '빠르게 쳐도 소리가 밀리지 않게 했습니다.',
        items: [
          <><code>&lt;audio&gt;</code> 태그로 시험해 보니 빠르게 칠 때 소리가 밀림</>,
          <>효과음을 <code>AudioBuffer</code>로 미리 디코딩해 두고 키를 누를 때마다 새 소스 노드로 재생</>,
        ],
      },
      {
        heading: '계산 로직이 깨지지 않게 테스트로 지켰습니다.',
        items: [
          <>정확도·타수 계산을 UI에서 떼어 순수 함수로 만들고 Jest 테스트 작성. 겹받침·쌍자음·0 나누기 케이스 포함, <b>계산 모듈 라인 커버리지 100%</b></>,
          <>100ms 타이머 갱신마다 반복되던 자모 분리 연산을 <code>useMemo</code>로 입력이 바뀔 때만 수행</>,
        ],
      },
      {
        heading: '팀이 같은 명세를 보도록 맞췄습니다.',
        items: [
          '자주 바뀌던 API 명세를 노션에서 Swagger로 옮겨 백엔드 팀원과 맞추고, PR 리뷰 규칙을 정해 적용',
        ],
      },
    ],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/eeheueklf/typinggame' },
      { label: 'Demo ↗', href: 'https://tyletype.vercel.app/' },
    ],
  },
];

const EDUCATION = [
  { content: <><b>동국대학교</b> 컴퓨터정보통신공학부 컴퓨터공학전공 학사</>, date: '2021.03 - 2026.03' },
];

const ACTIVITIES = [
  { content: <><b>동국대학교 여름 종합설계 결과 발표회 최우수상</b> (3인), 인테리어 이미지 생성 웹 서비스에서 비전 모델을 CLIP → SigLIP으로 교체하고 Python으로 파인튜닝</>, date: '2025.06' },
  { content: <><b>CAPS</b> 동국대학교 중앙 프로그래밍 동아리, 임원진 → 회장</>, date: '2021.03 - 2022.06' },
  { content: '아두이노 활용 코딩 교육 활동 (총 57시간), 시립서울청소년센터', date: '2022.06 - 2022.08' },
  { content: <>동국대학교 어드벤처디자인경진대회 <b>장려상</b>, 아두이노 기반 스마트 창문 제어 시스템 구현</>, date: '2021.12' },
];

function Section({ label, title, children }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionLabel}>{label}</div>
      <Heading as="h2" className={styles.sectionTitle}>{title}</Heading>
      {children}
    </section>
  );
}

function Block({ heading, items }) {
  return (
    <div className={styles.block}>
      <h4 className={styles.blockHeading}>{heading}</h4>
      <ul>
        {items.map((it, i) => <li key={i}>{it}</li>)}
      </ul>
    </div>
  );
}

function Project({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  return (
    <article className={styles.project}>
      <div className={styles.projectHeader}>
        <h3 className={styles.projectTitle}>{project.name}</h3>
        <p className={styles.projectSub}>{project.sub}</p>
        <div className={styles.stack}>
          {project.stack.map(s => <span key={s} className={styles.stackChip}>{s}</span>)}
        </div>
      </div>
      <img
        className={styles.projectImage}
        src={imageSrc}
        alt={project.image.alt}
        width={1200}
        height={744}
        loading="lazy"
        decoding="async"
      />
      <p className={styles.projectDesc}>{project.desc}</p>
      {project.blocks.map((b, i) => <Block key={i} heading={b.heading} items={b.items} />)}
      {project.links?.length > 0 && (
        <div className={styles.links}>
          {project.links.map(l => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
          ))}
        </div>
      )}
    </article>
  );
}

function ItemList({ items }) {
  return items.map((it, i) => (
    <div key={i} className={styles.item}>
      <span className={styles.itemContent}>{it.content}</span>
      <span className={styles.itemDate}>{it.date}</span>
    </div>
  ));
}

export default function About() {
  return (
    <Layout title="Portfolio" description="하유경 Portfolio">
      <Head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </Head>
      <div className={styles.root}>
        <div className={styles.container}>
          <header className={styles.hero}>
            <Heading as="h1" className={styles.heroTitle}>
              하유경 <small className={styles.heroRole}>Frontend Developer</small>
            </Heading>
            <p className={styles.tagline}>일 평균 방문자 400명 규모의 게임 유틸리티 사이트를 Next.js로 혼자 기획·개발·운영하는 프론트엔드 개발자입니다. 결과가 맞아 보여도 측정하고 검증해 숨은 원인을 찾고, 고친 뒤 같은 지표로 다시 잽니다.</p>
            <div className={styles.meta}>
              <span>
                <a href="https://github.com/eeheueklf" target="_blank" rel="noopener noreferrer">github.com/eeheueklf</a>
              </span>
              <span>
                <a href="https://eeheueklf.github.io/" target="_blank" rel="noopener noreferrer">eeheueklf.github.io</a>
              </span>
              <span>
                <a href="mailto:eeheueklf@gmail.com">eeheueklf@gmail.com</a>
              </span>
            </div>
          </header>

          <div className={resumeStyles.statusSection}>
            <div className={resumeStyles.statusRow}>
              <ProjectUpdateCard />
              <GitHubMiniCalendar />
            </div>
          </div>

          <Section label="Project" title="프로젝트">
            {PROJECTS.map(p => <Project key={p.name} project={p} />)}
          </Section>

          <Section label="Education" title="학력">
            <ItemList items={EDUCATION} />
          </Section>

          <Section label="Activities" title="활동">
            <ItemList items={ACTIVITIES} />
          </Section>

          <footer className={styles.footer}>
            <a href="mailto:eeheueklf@gmail.com">Email</a>
            <a href="https://github.com/eeheueklf" target="_blank" rel="noopener noreferrer">Github</a>
          </footer>
        </div>
      </div>
    </Layout>
  );
}
