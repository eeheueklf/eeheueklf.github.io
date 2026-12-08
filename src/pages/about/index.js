// /about — 화면에서는 A4 폭의 종이로 보이고, Ctrl+P('PDF로 저장')로 그대로 A4 PDF 가 나온다.
// 글 중심: 이름 → 정보·기간 → 소개 → 스택 → 항목 → 링크. 쪽은 손으로 나누지 않고 흐르는 대로 나뉜다
// (항목 하나는 갈라지지 않고, 제목은 바로 아래 내용과 붙어 다닌다).
import Shell, { CONTACTS, ExtLink } from './_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from './_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from './_widgets';
import styles from './index.module.css';

const short = href => href.replace(/^https?:\/\//, '').replace(/\/$/, '');

// short: 짧은 섹션(학력·활동). 쪽 경계에서 갈라지지 않고 서로 붙어 다닌다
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
      </div>
      <div className={styles.body}>
        <p className={styles.lede}>{project.desc}</p>
        <p className={styles.stack}>{project.stack.join(' · ')}</p>
        <ul className={styles.items}>{project.items.map((it, i) => <li key={i}>{it}</li>)}</ul>
        {/* 종이로 뽑아도 알 수 있게 주소를 함께 적는다 */}
        <p className={styles.links}>
          {project.links.map(l => (
            <span key={l.href}>{l.label.replace(' ↗', '')} — <ExtLink href={l.href}>{short(l.href)}</ExtLink></span>
          ))}
        </p>
      </div>
    </article>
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

export default function About() {
  // 웹폰트가 다 뜬 뒤에 인쇄해야 PDF 에 Pretendard 가 들어간다
  const print = async () => {
    await document.fonts.ready;
    window.print();
  };
  return (
    <Shell variant="D" noindex={false}>
      <div className={styles.desk}>
        <div className={styles.toolbar}>
          <button type="button" className={styles.printButton} onClick={print}>PDF로 저장</button>
        </div>
        <div className={styles.paper}>
          <header className={styles.header}>
            <h1 className={styles.name}>하유경 <small>Frontend Developer</small></h1>
            <p className={styles.tagline}>{TAGLINE}</p>
            <p className={styles.contacts}>
              {CONTACTS.map(c => <ExtLink key={c.href} href={c.href}>{c.label}</ExtLink>)}
            </p>
          </header>
          {/* 실시간으로 불러오는 요소라 화면에서만 보인다 (인쇄·PDF 에는 없음) */}
          <div className={styles.status}>
            <ProjectUpdateCard styles={styles} />
            <GitHubMiniCalendar styles={styles} />
          </div>
          <Section title="Project" label="프로젝트">
            {PROJECTS.map(p => <Project key={p.id} project={p} />)}
          </Section>
          <Section title="Education" label="학력" short>
            <Rows items={EDUCATION} />
          </Section>
          <Section title="Activities" label="활동" short>
            <Rows items={ACTIVITIES} />
          </Section>
        </div>
      </div>
    </Shell>
  );
}
