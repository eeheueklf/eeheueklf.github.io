// 안 C — 왼쪽 고정 목차 + 본문. 블록은 2열(제목 | 항목)이라 제목 열만 훑어도 된다.
import { useEffect, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

import Shell, { CONTACTS, ExtLink } from '../about/_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from '../about/_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from '../about/_widgets';
import styles from './index.module.css';

const TOC = [
  ...PROJECTS.map(p => ({ id: p.id, label: p.name })),
  { id: 'education', label: '학력' },
  { id: 'activities', label: '활동' },
];

// 화면 위쪽 기준선을 지난 마지막 섹션을 현재 위치로 본다
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.3;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // 끝까지 내리면 짧은 마지막 섹션을 현재 위치로
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = ids[ids.length - 1];
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);
  return active;
}

function Project({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  return (
    <section className={styles.section} id={project.id}>
      <header className={styles.projectHead}>
        <div>
          <h2 className={styles.projectTitle}>{project.name}</h2>
          <p className={styles.projectSub}>{project.sub}</p>
          <p className={styles.projectDesc}>{project.desc}</p>
          <p className={styles.stack}>{project.stack.join(' · ')}</p>
          <p className={styles.projectLinks}>
            {project.links.map(l => <ExtLink key={l.href} href={l.href}>{l.label}</ExtLink>)}
          </p>
        </div>
        <img className={styles.shot} src={imageSrc} alt={project.image.alt} width={1200} height={744} loading="lazy" decoding="async" />
      </header>
      {project.blocks.map((b, i) => (
        <div key={i} className={styles.block}>
          <h3 className={styles.blockHeading}>{b.heading}</h3>
          <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}

function ListSection({ id, title, items }) {
  return (
    <section className={styles.section} id={id}>
      <div className={styles.block}>
        <h2 className={styles.listTitle}>{title}</h2>
        <ul className={styles.rows}>
          {items.map((it, i) => (
            <li key={i}>
              <span>{it.content}</span>
              <span className={styles.rowDate}>{it.date}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const TOC_IDS = TOC.map(t => t.id);

export default function AboutC() {
  const active = useActiveSection(TOC_IDS);
  return (
    <Shell variant="C">
      <div className={styles.page}>
        <nav className={styles.toc} aria-label="목차">
          <ul>
            {TOC.map(t => (
              <li key={t.id}>
                <a href={`#${t.id}`} aria-current={t.id === active ? 'location' : undefined}>{t.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.main}>
          <header className={styles.hero}>
            <h1 className={styles.name}>하유경 <small>Frontend Developer</small></h1>
            <p className={styles.tagline}>{TAGLINE}</p>
            <p className={styles.contacts}>
              {CONTACTS.map(c => <ExtLink key={c.href} href={c.href}>{c.label}</ExtLink>)}
            </p>
          </header>

          <div className={styles.status}>
            <ProjectUpdateCard />
            <GitHubMiniCalendar />
          </div>

          {PROJECTS.map(p => <Project key={p.id} project={p} />)}
          <ListSection id="education" title="학력" items={EDUCATION} />
          <ListSection id="activities" title="활동" items={ACTIVITIES} />

          <footer className={styles.footer}>
            <a href="mailto:eeheueklf@gmail.com">Email</a>
            <ExtLink href="https://github.com/eeheueklf">Github</ExtLink>
          </footer>
        </div>
      </div>
    </Shell>
  );
}
