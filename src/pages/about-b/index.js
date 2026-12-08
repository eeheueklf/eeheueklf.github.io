// /about-b — 인쇄(PDF로 저장)용. 화면에서는 A4 종이 모양으로 보이고, Ctrl+P 로 그대로 A4 PDF 가 나온다.
// 종이 한 장이 .sheet 하나. 어느 장에 무엇을 둘지는 아래 SHEETS 에서 정한다.
import useBaseUrl from '@docusaurus/useBaseUrl';
import Link from '@docusaurus/Link';

import Shell, { CONTACTS, ExtLink } from '../about/_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from '../about/_content';
import styles from './index.module.css';

const short = href => href.replace(/^https?:\/\//, '').replace(/\/$/, '');

function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.name}>하유경 <small>Frontend Developer</small></h1>
      <p className={styles.tagline}>{TAGLINE}</p>
      <p className={styles.contacts}>
        {CONTACTS.map(c => <ExtLink key={c.href} href={c.href}>{c.label}</ExtLink>)}
      </p>
    </header>
  );
}

function SectionTitle({ title, label }) {
  return (
    <h2 className={styles.sectionTitle}>{title}. <small>{label}</small></h2>
  );
}

function Project({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  return (
    <article className={styles.entry}>
      <div className={styles.side}>
        <h3 className={styles.entryName}>{project.name}</h3>
        {/* sub 는 "설명 · 역할 · 기간" 한 문장. 구분점에서만 줄을 나눈다 */}
        <p className={styles.entryMeta}>
          {project.sub.split(' · ').map(part => <span key={part}>{part}</span>)}
        </p>
        <img className={styles.shot} src={imageSrc} alt={project.image.alt} width={1200} height={744} />
      </div>
      <div className={styles.body}>
        <p className={styles.lede}>{project.desc}</p>
        <p className={styles.stack}>{project.stack.join(' · ')}</p>
        <ul className={styles.items}>{project.items.map((it, i) => <li key={i}>{it}</li>)}</ul>
        {/* 종이로 뽑아도 알 수 있게 주소를 함께 적는다 */}
        <p className={styles.links}>
          {project.links.map(l => (
            <ExtLink key={l.href} href={l.href}>{l.label.replace(' ↗', '')} — {short(l.href)}</ExtLink>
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

// 종이 한 장에 들어갈 내용. 내용이 늘어 한 장을 넘치면 인쇄에서는 다음 쪽으로 자연스럽게 넘어간다.
const SHEETS = [
  () => (
    <>
      <Header />
      <SectionTitle title="Project" label="프로젝트" />
      <Project project={PROJECTS[0]} />
      <Project project={PROJECTS[1]} />
    </>
  ),
  () => (
    <>
      <Project project={PROJECTS[2]} />
      <SectionTitle title="Education" label="학력" />
      <Rows items={EDUCATION} />
      <SectionTitle title="Activities" label="활동" />
      <Rows items={ACTIVITIES} />
    </>
  ),
];

export default function AboutPrint() {
  // 웹폰트가 다 뜬 뒤에 인쇄해야 PDF 에 Pretendard 가 들어간다
  const print = async () => {
    await document.fonts.ready;
    window.print();
  };
  return (
    <Shell variant="B">
      <div className={styles.desk}>
        <div className={styles.toolbar}>
          <button type="button" className={styles.printButton} onClick={print}>PDF로 저장</button>
          <Link to="/about">/about으로 돌아가기</Link>
        </div>
        {SHEETS.map((Sheet, i) => (
          <section key={i} className={styles.sheet} aria-label={`${i + 1}쪽`}>
            <Sheet />
          </section>
        ))}
      </div>
    </Shell>
  );
}
