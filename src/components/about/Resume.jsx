// /about — 화면에서는 A4 폭의 종이로 보이고, Ctrl+P('PDF로 저장')로 그대로 A4 PDF 가 나온다.
// 글 중심: 이름 → 정보·기간 → 소개 → 스택 → 항목 → 링크. 쪽은 손으로 나누지 않고 흐르는 대로 나뉜다
// (항목 하나는 갈라지지 않고, 제목은 바로 아래 내용과 붙어 다닌다).
import { CONTACTS, ExtLink } from './links';
import { TAGLINE, SKILLS, PROJECTS, AI_AUTOMATION, EDUCATION, ACTIVITIES } from './content';
import styles from './Resume.module.css';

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
        {project.items.length > 0 && <ul className={styles.items}>{project.items.map((it, i) => <li key={i}>{it}</li>)}</ul>}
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

// children: 실시간 요소(about.astro 가 섬으로 넣는 LiveStatus). 홈의 미리보기는 PDF 처럼 빼고 그린다
export function ResumePaper({ children }) {
  return (
        <div className={styles.paper}>
          <header className={styles.header}>
            <h1 className={styles.name}>하유경 <small>Frontend Developer</small></h1>
            <p className={styles.tagline}>{TAGLINE}</p>
            <p className={styles.contacts}>
              {CONTACTS.map(c => <ExtLink key={c.href} href={c.href}>{c.label}</ExtLink>)}
            </p>
          </header>
          {children}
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
        </div>
  );
}

// 홈 서류철의 '이력서' 칸: 좁은 화면에서도 A4 배치(fluid 없음), 휴대폰에서는 폭만 줄인다
export function ResumePreview() {
  return (
    <div className={`${styles.desk} ${styles.preview}`}>
      <ResumePaper />
    </div>
  );
}

export { styles };
