// /about-e — 예전 디자인(86d2c08 "about으로 이동" 시점의 about 화면)에 지금 내용을 넣은 비교용 미리보기.
import Heading from '@theme/Heading';
import useBaseUrl from '@docusaurus/useBaseUrl';

import Shell, { CONTACTS, ExtLink } from '../about/_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from '../about/_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from '../about/_widgets';
import statusStyles from './status.module.css';
import styles from './index.module.css';

function Section({ label, title, children }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionLabel}>{label}</div>
      <Heading as="h2" className={styles.sectionTitle}>{title}</Heading>
      {children}
    </section>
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
      {/* 예전 디자인에는 스크린샷 자리가 없었다. 머리와 소개 사이에 둔다 */}
      <img className={styles.projectImage} src={imageSrc} alt={project.image.alt} width={1200} height={744} loading="lazy" decoding="async" />
      <p className={styles.projectDesc}>{project.desc}</p>
      {project.blocks.map((b, i) => (
        <div key={i} className={styles.block}>
          <h4 className={styles.blockHeading}>{b.heading}</h4>
          <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
        </div>
      ))}
      <div className={styles.links}>
        {project.links.map(l => <ExtLink key={l.href} href={l.href}>{l.label}</ExtLink>)}
      </div>
    </article>
  );
}

// 예전에는 제목 · 기간 · 설명 세 줄이었다. 지금 내용은 한 문장 + 기간이라 설명 자리와 기간 자리에 넣는다
function ItemList({ items }) {
  return items.map((it, i) => (
    <div key={i} className={styles.item}>
      <p className={styles.itemDesc}>{it.content}</p>
      <p className={styles.itemMeta}>{it.date}</p>
    </div>
  ));
}

export default function AboutE() {
  return (
    <Shell variant="E" site>
      <div className={styles.root}>
        <div className={styles.container}>
          <header className={styles.hero}>
            <Heading as="h1" className={styles.heroTitle}>
              하유경 <small className={styles.heroRole}>Frontend Developer</small>
            </Heading>
            <p className={styles.tagline}>{TAGLINE}</p>
            <div className={styles.meta}>
              {CONTACTS.map(c => <span key={c.href}><ExtLink href={c.href}>{c.label}</ExtLink></span>)}
            </div>
          </header>

          <div className={statusStyles.statusSection}>
            <div className={statusStyles.statusRow}>
              <ProjectUpdateCard styles={statusStyles} />
              <GitHubMiniCalendar styles={statusStyles} />
            </div>
          </div>

          <Section label="Project" title="프로젝트">
            {PROJECTS.map(p => <Project key={p.id} project={p} />)}
          </Section>
          <Section label="Education" title="학력">
            <ItemList items={EDUCATION} />
          </Section>
          <Section label="Activities" title="활동">
            <ItemList items={ACTIVITIES} />
          </Section>

          <footer className={styles.footer}>
            <a href="mailto:eeheueklf@gmail.com">Email</a>
            <ExtLink href="https://github.com/eeheueklf">Github</ExtLink>
          </footer>
        </div>
      </div>
    </Shell>
  );
}
