// /about — 화면에서는 A4 폭의 종이로 보이고, Ctrl+P('PDF로 저장')로 그대로 A4 PDF 가 나온다.
// 글 중심: 이름 → 정보·기간 → 소개 → 스택 → 항목 → 링크. 쪽은 손으로 나누지 않고 흐르는 대로 나뉜다
// (항목 하나는 갈라지지 않고, 제목은 바로 아래 내용과 붙어 다닌다).
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
import Link from '@docusaurus/Link';
import Shell, { CONTACTS, ExtLink } from './_Shell';
import { TAGLINE, SKILLS, PROJECTS, AI_AUTOMATION, EDUCATION, ACTIVITIES, PORTFOLIO } from './_content';
import { ProjectUpdateCard, GitHubCalendar } from './_widgets';
import styles from './index.module.css';

// short: 짧은 섹션(기술 스택·학력·활동). 쪽 경계에서 갈라지지 않고 서로 붙어 다닌다
function Section({ title, label, short: isShort = false, children }) {
  return (
    <section className={isShort ? `${styles.section} ${styles.shortSection}` : styles.section}>
      <h2 className={styles.sectionTitle}>{title}. <small>{label}</small></h2>
      {children}
    </section>
  );
}

function Project({ project }) {
  return (
    <article className={styles.entry}>
      <div className={styles.side}>
        <h3 className={styles.entryName}>{project.name}</h3>
        {/* sub 는 "설명 · 역할 · 기간" 한 문장. 구분점에서만 줄을 나눈다 */}
        <p className={styles.entryMeta}>
          {project.sub.split(' · ').map(part => <span key={part}>{part}</span>)}
        </p>
        {/* 주소 대신 이름에 링크를 건다 (PDF 에서도 눌린다) */}
        {project.links?.length > 0 && (
          <p className={styles.links}>
            {project.links.map(l => (
              <ExtLink key={l.href} href={l.href}>{l.label.replace(' ↗', '')}</ExtLink>
            ))}
          </p>
        )}
      </div>
      <div className={styles.body}>
        {project.desc && <p className={styles.lede}>{project.desc}</p>}
        <p className={styles.stack}>{project.stack.join(' · ')}</p>
        <ul className={styles.items}>{project.items.map((it, i) => <li key={i}>{it}</li>)}</ul>
      </div>
    </article>
  );
}

const period = project => project.sub.split(' · ').at(-1);
const projectAnchor = id => `portfolio-${id}`;

// 목차 한 줄: 제목 ··· 쪽 번호
function TocRow({ href, page, sub = false, children }) {
  return (
    <li className={sub ? `${styles.tocRow} ${styles.tocSub}` : styles.tocRow}>
      <a href={href}>{children}</a>
      <span className={styles.tocDots} aria-hidden="true" />
      <span className={styles.tocPage}>{page}</span>
    </li>
  );
}

function Tech({ items }) {
  return <span className={styles.tech}>{items.join(', ')}</span>;
}

// 글머리 아래 표: 첫 줄은 열 제목, 각 줄의 첫 칸은 행 제목
function PointTable({ table }) {
  return (
    <table className={styles.pointTable}>
      <thead>
        <tr>{table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr>
      </thead>
      <tbody>
        {table.rows.map(([label, ...cells], i) => (
          <tr key={i}>
            <th scope="row">{label}</th>
            {cells.map((cell, j) => <td key={j}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// 주제 절: "제목 | 쓴 기술" → 그림 · 굵은 글머리와 (표,) 문단 · 코드
function Topic({ topic }) {
  const { withBaseUrl } = useBaseUrlUtils();
  return (
    <section id={topic.id} className={styles.topic}>
      <h3 className={styles.topicTitle}>{topic.title}<Tech items={topic.tech} /></h3>
      {topic.content.map((c, i) => {
        if (c.type === 'figures') {
          return (
            <div key={i} className={c.images.length > 1 ? `${styles.figures} ${styles.figuresPair}` : styles.figures}>
              {c.images.map(img => (
                <figure key={img.src} className={styles.figure}>
                  <img src={withBaseUrl(img.src)} alt={img.caption} width={img.width} height={img.height} />
                  <figcaption>{img.caption}</figcaption>
                </figure>
              ))}
            </div>
          );
        }
        if (c.type === 'code') return <pre key={i} className={styles.codeBlock}><code>{c.code}</code></pre>;
        return (
          <div key={i} className={styles.point}>
            <h4 className={styles.pointHead}>{c.head}</h4>
            {c.table && <PointTable table={c.table} />}
            <p>{c.body}</p>
          </div>
        );
      })}
      {topic.refs && (
        <p className={styles.topicRef}>
          {topic.refs.map((r, i) => <span key={r.href}>{i > 0 && ' · '}<ExtLink href={r.href}>{r.label}</ExtLink></span>)}
        </p>
      )}
    </section>
  );
}

// 포트폴리오: 목차 → 프로젝트(제목 → 메타 한 줄 → 소개 → 주제 절). 쪽은 흐르는 대로 나뉜다
function Portfolio() {
  const { withBaseUrl } = useBaseUrlUtils();
  const entries = PORTFOLIO.map(entry => ({ ...entry, project: PROJECTS.find(p => p.id === entry.projectId) }));
  return (
    <section className={styles.portfolio}>
      <h2 className={styles.portfolioTitle}>Portfolio <small>프로젝트 상세</small></h2>
      <ol className={styles.toc}>
        {entries.map(({ project, kind, page, topics }) => (
          <li key={project.id}>
            <ol>
              <TocRow href={`#${projectAnchor(project.id)}`} page={page}>{kind}: {project.name}</TocRow>
              {topics.map(t => (
                <TocRow key={t.id} href={`#${t.id}`} page={t.page} sub>{t.title}<Tech items={t.tech} /></TocRow>
              ))}
            </ol>
          </li>
        ))}
      </ol>
      {entries.map(({ project, kind, screens, topics }) => (
        <article key={project.id} id={projectAnchor(project.id)} className={styles.pfProject}>
          <h2 className={styles.pfTitle}>{kind}: {project.name}</h2>
          <p className={styles.pfMeta}>
            <span>{project.links.map(l => <ExtLink key={l.href} href={l.href}>{l.label.replace(' ↗', '')}</ExtLink>)}</span>
            <span>{period(project)}</span>
            <Tech items={project.stack} />
          </p>
          {screens && (
            <img className={styles.pfScreens} src={withBaseUrl(screens.src)} alt={screens.alt} width={screens.width} height={screens.height} />
          )}
          {(project.descLong ?? [project.desc]).map(text => <p key={text} className={styles.pfIntro}>{text}</p>)}
          {topics.map(t => <Topic key={t.id} topic={t} />)}
        </article>
      ))}
    </section>
  );
}

function Rows({ items }) {
  return items.map((it, i) => (
    <div key={i} className={styles.row}>
      <p className={styles.rowDate}>{it.date}</p>
      <p>{it.content}</p>
    </div>
  ));
}

// live: 실시간으로 불러오는 요소(최근 업데이트·잔디)까지 그릴지. 홈의 미리보기는 PDF 처럼 빼고 그린다
function ResumePaper({ live }) {
  return (
        <div className={styles.paper}>
          <header className={styles.header}>
            <h1 className={styles.name}>하유경 <small>Frontend Developer</small></h1>
            <p className={styles.tagline}>{TAGLINE}</p>
            <p className={styles.contacts}>
              {CONTACTS.map(c => <ExtLink key={c.href} href={c.href}>{c.label}</ExtLink>)}
            </p>
          </header>
          {/* 실시간으로 불러오는 요소라 화면에서만 보인다 (인쇄·PDF 에는 없음) */}
          {live && (
            <div className={styles.status}>
              <ProjectUpdateCard styles={styles} />
              <GitHubCalendar styles={styles} />
            </div>
          )}
          <Section title="Skills" label="기술 스택" short>
            <Rows items={SKILLS.map(s => ({ date: s.label, content: s.items.join(', ') }))} />
          </Section>
          <Section title="Project" label="프로젝트">
            {PROJECTS.map(p => <Project key={p.id} project={p} />)}
          </Section>
          <Section title="AI Automation" label="AI 개발 자동화">
            {AI_AUTOMATION.map(p => <Project key={p.id} project={p} />)}
          </Section>
          <Section title="Education" label="학력" short>
            <Rows items={EDUCATION} />
          </Section>
          <Section title="Activities" label="활동" short>
            <Rows items={ACTIVITIES} />
          </Section>
          <Portfolio />
        </div>
  );
}

// 홈 서류철의 '이력서' 칸: 좁은 화면에서도 A4 배치 그대로(fluid 없음)
export function ResumePreview() {
  return (
    <div className={`${styles.desk} ${styles.preview}`}>
      <ResumePaper live={false} />
    </div>
  );
}

export default function About() {
  // 웹폰트가 다 뜬 뒤에 인쇄해야 PDF 에 Pretendard 가 들어간다
  const print = async () => {
    await document.fonts.ready;
    window.print();
  };
  return (
    <Shell>
      <div className={`${styles.desk} ${styles.fluid}`}>
        <div className={styles.toolbar}>
          <Link to="/" className={styles.back}>← files</Link>
          <button type="button" className={styles.printButton} onClick={print}>PDF로 저장</button>
        </div>
        <ResumePaper live />
      </div>
    </Shell>
  );
}
