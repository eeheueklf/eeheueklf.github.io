// /about — 한 단 이력서형. 왼쪽에 프로젝트 정보, 오른쪽에 소개 인용구 → 스택 → 성과 제목 → 목록.
// 글자 크기·줄 간격·굵기는 한 벌(16/24, 14/20, 12/16 · 400/600)만 쓴다.
import { useRef } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

import Shell, { CONTACTS, ExtLink } from './_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from './_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from './_widgets';
import styles from './index.module.css';

function Section({ title, label, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}.</h2>
      <p className={styles.sectionLabel}>{label}</p>
      {children}
    </section>
  );
}

// 썸네일을 누르면 네이티브 <dialog> 로 크게 보여 준다. Esc·바깥 클릭·닫기 버튼으로 닫힌다
function Screenshot({ src, alt }) {
  const dialogRef = useRef(null);
  return (
    <>
      <button type="button" className={styles.thumbButton} aria-label={`${alt} 크게 보기`} onClick={() => dialogRef.current.showModal()}>
        <img className={styles.thumb} src={src} alt={alt} width={1200} height={744} loading="lazy" decoding="async" />
        <span className={styles.thumbHint} aria-hidden="true">크게 보기</span>
      </button>
      <dialog
        ref={dialogRef}
        className={styles.zoom}
        aria-label={alt}
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        <img src={src} alt={alt} width={1200} height={744} loading="lazy" decoding="async" />
        <form method="dialog">
          <button className={styles.zoomClose} aria-label="닫기">닫기</button>
        </form>
      </dialog>
    </>
  );
}

function Project({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  return (
    <article className={styles.entry}>
      <header className={styles.entryHead}>
        <h3 className={styles.entryName}>{project.name}</h3>
        {/* sub 는 "설명 · 역할 · 기간" 한 문장. 구분점에서만 줄을 나눈다 */}
        <p className={styles.entryMeta}>
          {project.sub.split(' · ').map(part => <span key={part}>{part}</span>)}
        </p>
        <p className={styles.entryLinks}>
          {project.links.map(l => <ExtLink key={l.href} href={l.href}>{l.label}</ExtLink>)}
        </p>
        <Screenshot src={imageSrc} alt={project.image.alt} />
      </header>
      <div className={styles.entryBody}>
        <blockquote className={styles.lede}>{project.desc}</blockquote>
        <ul className={styles.tags} aria-label="사용 기술">
          {project.stack.map(s => <li key={s}>{s}</li>)}
        </ul>
        {project.blocks.map((b, i) => (
          <section key={i} className={styles.block}>
            <h4 className={styles.blockHeading}>{b.heading}</h4>
            <ul className={styles.items}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
          </section>
        ))}
      </div>
    </article>
  );
}

function Rows({ items }) {
  return items.map((it, i) => (
    <div key={i} className={styles.entry}>
      <p className={styles.rowDate}>{it.date}</p>
      <p className={styles.rowContent}>{it.content}</p>
    </div>
  ));
}

export default function About() {
  return (
    <Shell variant="D" noindex={false}>
      <div className={styles.page}>
        <header className={styles.hero}>
          <h1 className={styles.name}>하유경 <small>Frontend Developer</small></h1>
          <blockquote className={styles.intro}>{TAGLINE}</blockquote>
          <p className={styles.contacts}>
            {CONTACTS.map(c => <ExtLink key={c.href} href={c.href}>{c.label}</ExtLink>)}
          </p>
        </header>

        <div className={styles.status}>
          <ProjectUpdateCard />
          <GitHubMiniCalendar />
        </div>

        <Section title="Project" label="프로젝트">
          {PROJECTS.map(p => <Project key={p.id} project={p} />)}
        </Section>
        <Section title="Education" label="학력">
          <Rows items={EDUCATION} />
        </Section>
        <Section title="Activities" label="활동">
          <Rows items={ACTIVITIES} />
        </Section>

        <footer className={styles.footer}>
          <a href="mailto:eeheueklf@gmail.com">Email</a>
          <ExtLink href="https://github.com/eeheueklf">Github</ExtLink>
        </footer>
      </div>
    </Shell>
  );
}
