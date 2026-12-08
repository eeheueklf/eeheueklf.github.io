import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Heading from '@theme/Heading';
import useBaseUrl from '@docusaurus/useBaseUrl';

import styles from './index.module.css';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from './_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from './_widgets';

function Section({ label, title, children }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <Heading as="h2" className={styles.sectionTitle}>{title}</Heading>
        <span className={styles.sectionLabel}>{label}</span>
      </div>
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
  return (
    <div className={styles.listCard}>
      {items.map((it, i) => (
        <div key={i} className={styles.item}>
          <span className={styles.itemContent}>{it.content}</span>
          <span className={styles.itemDate}>{it.date}</span>
        </div>
      ))}
    </div>
  );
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
            <p className={styles.tagline}>{TAGLINE}</p>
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

          <div className={styles.statusRow}>
            <ProjectUpdateCard styles={styles} />
            <GitHubMiniCalendar styles={styles} />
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
