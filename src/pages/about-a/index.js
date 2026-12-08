// 안 A — 글 중심 한 단. 상자 없이 여백·크기·굵기·얇은 선으로만 위계를 만든다.
import useBaseUrl from '@docusaurus/useBaseUrl';

import Shell, { CONTACTS, ExtLink } from '../about/_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from '../about/_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from '../about/_widgets';
import styles from './index.module.css';

function Project({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  return (
    <article className={styles.project}>
      <header className={styles.projectHead}>
        <div>
          <h3 className={styles.projectTitle}>{project.name}</h3>
          <p className={styles.projectSub}>{project.sub}</p>
          <p className={styles.stack}>{project.stack.join(' · ')}</p>
          <p className={styles.projectLinks}>
            {project.links.map(l => <ExtLink key={l.href} href={l.href}>{l.label}</ExtLink>)}
          </p>
        </div>
        <img className={styles.thumb} src={imageSrc} alt={project.image.alt} width={1200} height={744} loading="lazy" decoding="async" />
      </header>
      <p className={styles.projectDesc}>{project.desc}</p>
      {project.blocks.map((b, i) => (
        <section key={i} className={styles.block}>
          <h4 className={styles.blockHeading}>{b.heading}</h4>
          <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
        </section>
      ))}
    </article>
  );
}

function Rows({ items }) {
  return (
    <ul className={styles.rows}>
      {items.map((it, i) => (
        <li key={i}>
          <span className={styles.rowDate}>{it.date}</span>
          <span>{it.content}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AboutA() {
  return (
    <Shell variant="A">
      <div className={styles.page}>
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

        <section>
          <h2 className={styles.sectionTitle}>프로젝트</h2>
          {PROJECTS.map(p => <Project key={p.id} project={p} />)}
        </section>
        <section>
          <h2 className={styles.sectionTitle}>학력</h2>
          <Rows items={EDUCATION} />
        </section>
        <section>
          <h2 className={styles.sectionTitle}>활동</h2>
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
