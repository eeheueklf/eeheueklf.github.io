// /about — 화면에서는 A4 폭의 종이로 보이고, Ctrl+P('PDF로 저장')로 그대로 A4 PDF 가 나온다.
// 글 중심: 이름 → 정보·기간 → 소개 → 스택 → 항목 → 링크. 쪽은 손으로 나누지 않고 흐르는 대로 나뉜다
// (항목 하나는 갈라지지 않고, 제목은 바로 아래 내용과 붙어 다닌다).
import { Fragment } from 'react';
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
import Shell, { CONTACTS, ExtLink } from './_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES, CASES, CASE_HEAD, CASE_FOOT } from './_content';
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

const caseId = c => `case-${c.no}`;

function Project({ project }) {
  const cases = CASES.filter(c => c.projectId === project.id);
  return (
    <article className={styles.entry}>
      <div className={styles.side}>
        <h3 className={styles.entryName}>{project.name}</h3>
        {/* sub 는 "설명 · 역할 · 기간" 한 문장. 구분점에서만 줄을 나눈다 */}
        <p className={styles.entryMeta}>
          {project.sub.split(' · ').map(part => <span key={part}>{part}</span>)}
        </p>
        {/* 뒤쪽 사례 쪽으로 가는 연결. PDF 에서도 눌린다 */}
        {cases.length > 0 && (
          <p className={styles.more}>
            <span>자세히 →</span>
            {cases.map(c => <a key={c.no} href={`#${caseId(c)}`}>{c.no} · {c.topic}</a>)}
          </p>
        )}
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

// 사례 한 쪽: 머리줄 → 라벨 → 큰 제목 → 요약 → 맥락·담당 → 흐름 → 그림 → 찾은 것·바꾼 것·결과 → 쪽 번호
function Case({ item, page, total }) {
  const { withBaseUrl } = useBaseUrlUtils();
  const images = item.images ?? [];
  return (
    <article id={caseId(item)} className={styles.case}>
      <p className={styles.caseHead}>
        <span>{CASE_HEAD}</span>
        <span>PORTFOLIO · {item.no} · {item.project}</span>
      </p>
      <p className={styles.caseLabel}>{item.project} · {item.topic}</p>
      <h2 className={styles.caseTitle}>{item.title.map(line => <span key={line}>{line}</span>)}</h2>
      <p className={styles.caseSummary}>{item.summary}</p>
      <p className={styles.caseMeta}>
        <span>맥락: {item.context}</span>
        <span>담당: {item.role}</span>
      </p>
      <ol className={styles.flow}>
        {item.flow.map((step, i) => (
          <Fragment key={step}>
            {i > 0 && <li className={styles.flowArrow} aria-hidden="true">→</li>}
            <li className={styles.flowStep}>{step}</li>
          </Fragment>
        ))}
      </ol>
      {/* 그림이 둘이면(전·후) 나란히 놓는다 */}
      {images.length > 0 && (
        <div className={images.length > 1 ? `${styles.figures} ${styles.figuresPair}` : styles.figures}>
          {images.map(img => (
            <figure key={img.src} className={styles.figure}>
              <img src={withBaseUrl(img.src)} alt={img.caption} width={img.width} height={img.height} />
              <figcaption>{img.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <div className={styles.caseCols}>
        <div>
          <h3 className={styles.caseSub}>찾은 것</h3>
          <p>{item.found}</p>
        </div>
        <div>
          <h3 className={styles.caseSub}>바꾼 것</h3>
          <p>{item.changed}</p>
        </div>
      </div>
      <div className={styles.caseResult}>
        <h3 className={styles.caseSub}>결과</h3>
        <p>{item.result}</p>
        {item.ref && <p className={styles.caseRef}>관련 글 — <ExtLink href={item.ref}>{short(item.ref)}</ExtLink></p>}
      </div>
      <p className={styles.caseFoot}>
        <span>{CASE_FOOT.name} · <ExtLink href={`mailto:${CASE_FOOT.email}`}>{CASE_FOOT.email}</ExtLink></span>
        <span>{page}/{total}</span>
      </p>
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
    <Shell>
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
          {CASES.map((c, i) => <Case key={c.no} item={c} page={i + 1} total={CASES.length} />)}
        </div>
      </div>
    </Shell>
  );
}
