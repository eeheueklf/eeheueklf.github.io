// 안 B — 성과 먼저. 핵심 수치 타일 → 프로젝트 카드(블록 제목만 보이고 누르면 펼쳐짐).
import { useEffect, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

import Shell, { CONTACTS, ExtLink } from '../about/_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from '../about/_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from '../about/_widgets';
import styles from './index.module.css';

// 본문 블록에 이미 있는 값만 쓴다. target 은 `${project.id}-${블록 순번}`.
const TILES = [
  { value: '6.6s → 1.7s', label: 'LCP 모바일', project: 'Noiton', target: 'noiton-1' },
  { value: '약 87% 감소', label: 'Edge Request', project: '띵타운', target: 'ddingtown-2' },
  { value: '11% → 100%', label: '최적해 비율', project: '띵타운', target: 'ddingtown-1' },
  { value: '0.137 → 0', label: 'CLS', project: 'TYLE', target: 'tyle-1' },
];

function Project({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  return (
    <article className={styles.project} id={project.id}>
      <header className={styles.projectHead}>
        <div>
          <h3 className={styles.projectTitle}>{project.name}</h3>
          <p className={styles.projectSub}>{project.sub}</p>
          <p className={styles.projectDesc}>{project.desc}</p>
        </div>
        <img className={styles.thumb} src={imageSrc} alt={project.image.alt} width={1200} height={744} loading="lazy" decoding="async" />
      </header>
      <div className={styles.blocks}>
        {project.blocks.map((b, i) => (
          <details key={i} id={`${project.id}-${i + 1}`} className={styles.block} open={i === 0}>
            <summary><h4 className={styles.blockHeading}>{b.heading}</h4></summary>
            <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
          </details>
        ))}
      </div>
      <footer className={styles.projectFoot}>
        <span className={styles.stack}>{project.stack.join(' · ')}</span>
        <span className={styles.projectLinks}>
          {project.links.map(l => <ExtLink key={l.href} href={l.href}>{l.label}</ExtLink>)}
        </span>
      </footer>
    </article>
  );
}

function Rows({ items }) {
  return (
    <ul className={styles.rows}>
      {items.map((it, i) => (
        <li key={i}>
          <span>{it.content}</span>
          <span className={styles.rowDate}>{it.date}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AboutB() {
  const projectsRef = useRef(null);
  const [allOpen, setAllOpen] = useState(false);
  const blocks = () => [...projectsRef.current.querySelectorAll('details')];

  const toggleAll = () => {
    blocks().forEach(d => { d.open = !allOpen; });
    setAllOpen(!allOpen);
  };

  // 인쇄할 때는 모두 펼치고, 끝나면 원래대로
  useEffect(() => {
    let closed = [];
    const before = () => { closed = blocks().filter(d => !d.open); closed.forEach(d => { d.open = true; }); };
    const after = () => { closed.forEach(d => { d.open = false; }); closed = []; };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);

  return (
    <Shell variant="B">
      <div className={styles.page}>
        <header className={styles.hero}>
          <h1 className={styles.name}>하유경 <small>Frontend Developer</small></h1>
          <p className={styles.tagline}>{TAGLINE}</p>
          <p className={styles.contacts}>
            {CONTACTS.map(c => <ExtLink key={c.href} href={c.href}>{c.label}</ExtLink>)}
          </p>
        </header>

        <ul className={styles.tiles}>
          {TILES.map(t => (
            <li key={t.target}>
              <a href={`#${t.target}`} onClick={() => { document.getElementById(t.target).open = true; }}>
                <span className={styles.tileValue}>{t.value}</span>
                <span className={styles.tileLabel}>{t.label}</span>
                <span className={styles.tileProject}>{t.project}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.status}>
          <ProjectUpdateCard />
          <GitHubMiniCalendar />
        </div>

        <section ref={projectsRef}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>프로젝트</h2>
            <button type="button" className={styles.toggleAll} onClick={toggleAll} aria-pressed={allOpen}>
              {allOpen ? '모두 접기' : '모두 펼치기'}
            </button>
          </div>
          {PROJECTS.map(p => <Project key={p.id} project={p} />)}
        </section>

        <section>
          <div className={styles.sectionHead}><h2 className={styles.sectionTitle}>학력</h2></div>
          <Rows items={EDUCATION} />
        </section>
        <section>
          <div className={styles.sectionHead}><h2 className={styles.sectionTitle}>활동</h2></div>
          <Rows items={ACTIVITIES} />
        </section>

        <footer className={styles.footer}>
          <a href="mailto:eeheueklf@gmail.com">Email</a>
          <ExtLink href="https://github.com/eeheueklf">Github</ExtLink>
        </footer>
      </div>
    </Shell>
  );
}
