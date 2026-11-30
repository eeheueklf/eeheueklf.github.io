import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useEffect, useState } from 'react';

import { VALUES, PROJECTS, ACTIVITIES, EDUCATION } from './_data';
import styles from './index.module.css';

const TYPE_LABEL = { notice: '공지', update: '업데이트' };
const LOGOS = {
  띵타운: '/img/resume/ddingtown.png',
  Noiton: '/img/resume/noiton.png',
  TYLE: '/img/resume/tyle.png',
};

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
      <span className={styles.statusTitle}>Project update</span>
      {notices.length === 0 ? (
        <span className={styles.statusMuted}>불러오는 중...</span>
      ) : (
        notices.map(n => (
          <div key={n.id} className={styles.updateItem}>
            <span className={styles.statusMuted}>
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
      <span className={styles.statusTitle}>Making Lately</span>
      <div className={styles.cal}>
        {data.map((d, i) => (
          <div key={i} title={`${d.date}: ${d.count}`} className={styles.calCell} data-level={d.level} />
        ))}
      </div>
      <span className={styles.statusMuted}>{total} contributions in the last 2 weeks</span>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function GitHubMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

// 스크린샷은 Demo 카드의 커버로, GitHub 은 아이콘 카드로 보여 준다.
function CardRail({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  const cards = (project.links ?? []).map(l => {
    const label = l.label.replace(/\s*↗\s*$/, '');
    return { label, href: l.href, host: new URL(l.href).host, isDemo: label === 'Demo' };
  });
  if (!cards.length) return null;
  return (
    <div className={styles.rail}>
      {cards.map(c => (
        <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className={styles.card}>
          <div className={styles.cardMedia}>
            {c.isDemo ? (
              <img src={imageSrc} alt={project.image.alt} width={1200} height={744} loading="lazy" decoding="async" />
            ) : (
              <div className={styles.cardPlaceholder}><GitHubMark /></div>
            )}
            <span className={styles.cardIcon}><ExternalIcon /></span>
          </div>
          <span className={styles.cardLabel}>{c.label}</span>
          <span className={styles.cardHost}>{c.host}</span>
        </a>
      ))}
    </div>
  );
}

function Project({ project }) {
  const logo = useBaseUrl(LOGOS[project.name] ?? '');
  return (
    <article className={styles.project}>
      <h3 className={styles.projectTitle}>
        {LOGOS[project.name] && <img className={styles.logo} src={logo} alt="" width={22} height={22} />}
        {project.name}
      </h3>
      <p className={styles.meta}>{project.sub}</p>
      <p className={styles.stack}>{project.stack.join(' · ')}</p>
      <p className={styles.desc}>{project.desc}</p>
      <CardRail project={project} />
      <ul className={styles.list}>
        {project.blocks.map((b, i) => (
          <li key={i}>
            <span className={styles.blockHeading}>{b.heading}</span>
            <ul>
              {b.items.map((it, j) => <li key={j}>{it}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </article>
  );
}

function Entries({ items }) {
  return items.map(it => (
    <article key={it.title} className={styles.entry}>
      <h3 className={styles.entryTitle}>{it.title}</h3>
      <p className={styles.meta}>{it.meta}</p>
      <ul className={styles.list}>
        <li>{it.desc}</li>
      </ul>
    </article>
  ));
}

export default function About2() {
  return (
    <Layout title="Portfolio" description="하유경 Portfolio">
      <Head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </Head>
      <div className={styles.root}>
        <div className={styles.container}>
          <header>
            <h1 className={styles.name}>하유경</h1>
            <p className={styles.intro}>게임 유틸리티 사이트를 혼자 만들고 운영하는 프론트엔드 개발자</p>
            <p className={styles.contact}>
              <a href="mailto:eeheueklf@gmail.com">eeheueklf@gmail.com</a>
              <a href="https://github.com/eeheueklf" target="_blank" rel="noopener noreferrer">Github</a>
            </p>
          </header>

          <div className={styles.statusRow}>
            <ProjectUpdateCard />
            <GitHubMiniCalendar />
          </div>

          <Section title="일하는 방식">
            {VALUES.map((v, i) => (
              <article key={i} className={styles.entry}>
                <h3 className={styles.entryTitle}>{v.heading}</h3>
                <ul className={styles.list}>
                  {v.items.map((it, j) => <li key={j}>{it}</li>)}
                </ul>
              </article>
            ))}
          </Section>

          <Section title="프로젝트">
            {PROJECTS.map(p => <Project key={p.name} project={p} />)}
          </Section>

          <Section title="활동 · 수상">
            <Entries items={ACTIVITIES} />
          </Section>

          <Section title="학력">
            <Entries items={EDUCATION} />
          </Section>

          <footer className={styles.footer}>© 하유경</footer>
        </div>
      </div>
    </Layout>
  );
}
