// /about-a — 예전 디자인(83f06c9 "blog" 시점의 /resume 화면)에 지금 내용을 넣은 비교용 미리보기.
import Heading from '@theme/Heading';
import useBaseUrl from '@docusaurus/useBaseUrl';

import Shell, { CONTACTS, ExtLink } from '../about/_Shell';
import { TAGLINE, PROJECTS, EDUCATION, ACTIVITIES } from '../about/_content';
import { ProjectUpdateCard, GitHubMiniCalendar } from '../about/_widgets';
import { GitHubIcon, LinkIcon, DateIcon } from '../../components/Icons';
import { EmailIcon } from './_emailIcon';
import styles from './index.module.css';
import item from './project.module.css';

// 예전의 아이콘 버튼 줄. 지금 연락처 세 개를 같은 순서로 넣는다
function SocialLinks() {
  const blogIcon = useBaseUrl('/img/icon.png');
  const icons = [<GitHubIcon />, blogIcon, <EmailIcon />];
  return (
    <div className={styles.socialContainer}>
      {CONTACTS.map((c, i) => (
        <ExtLink key={c.href} href={c.href} className={styles.iconButton} aria-label={c.label}>
          {typeof icons[i] === 'string' ? <img src={icons[i]} alt="" className={styles.svgIcon} /> : icons[i]}
          <span className={styles.iconTooltip}>{c.label}</span>
        </ExtLink>
      ))}
    </div>
  );
}

function Divider({ label }) {
  return (
    <div className={styles.sectionDivider}>
      <span className={styles.sectionDividerLine} />
      <span className={styles.sectionDividerLabel}>{label}</span>
      <span className={styles.sectionDividerLine} />
    </div>
  );
}

// 예전 ProjectItem 의 모양: 기간 줄 → 제목 → 설명 → 링크 → 기술 → 본문
function Project({ project }) {
  const imageSrc = useBaseUrl(project.image.src);
  // sub 는 "설명 · 역할 · 기간". 기간은 날짜 줄에, 나머지는 설명 줄에 둔다
  const parts = project.sub.split(' · ');
  const period = parts[parts.length - 1];
  const summary = parts.slice(0, -1).join(' · ');
  return (
    <div className={item.projectItem}>
      <div className={item.dateSection}>
        <DateIcon />
        <p className={item.dateText}>{period}</p>
      </div>
      <div className={item.contentSection}>
        <div className={item.titleContainer}><strong>{project.name}</strong></div>
        <p className={item.description}>{summary}</p>
        <ul className={item.linkList}>
          {project.links.map(l => (
            <li key={l.href}>
              <ExtLink href={l.href} className={item.link}><LinkIcon /><span>{l.label}</span></ExtLink>
            </li>
          ))}
        </ul>
        <div className={item.badgeList}>
          {project.stack.map(t => <span key={t} className={item.badge}>{t}</span>)}
        </div>
        <img className={item.shot} src={imageSrc} alt={project.image.alt} width={1200} height={744} loading="lazy" decoding="async" />
        <div className={item.markdownContent}>
          <p>{project.desc}</p>
          {project.blocks.map((b, i) => (
            <section key={i}>
              <h4>{b.heading}</h4>
              <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

// 예전 화면에는 학력·활동이 없었다. 프로젝트 항목과 같은 모양(기간 줄 → 내용)으로 넣는다
function Rows({ items }) {
  return (
    <div className={styles.projectList}>
      {items.map((it, i) => (
        <div key={i} className={item.projectItem}>
          <div className={item.dateSection}>
            <DateIcon />
            <p className={item.dateText}>{it.date}</p>
          </div>
          <div className={item.contentSection}>
            <p className={item.description}>{it.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AboutA() {
  return (
    <Shell variant="A">
      <div className={styles.resumeRoot}>
        <div className={`container ${styles.topSection}`}>
          <div className={styles.leftColumn}>
            <header className={styles.heroBanner}>
              <p className={styles.eyebrow}>Frontend Developer</p>
              <Heading as="h1" className={styles.hanna}>하유경</Heading>
              <p className={styles.hero__description}>{TAGLINE}</p>
            </header>
            <SocialLinks />
          </div>
        </div>

        <div className={`container ${styles.statusSection}`}>
          <div className={styles.statusRow}>
            <ProjectUpdateCard styles={styles} />
            <GitHubMiniCalendar styles={styles} dark />
          </div>
        </div>

        <section className={`container ${styles.projectSection}`}>
          <Divider label="Project" />
          <Heading as="h2">프로젝트</Heading>
          <div className={styles.projectList}>
            {PROJECTS.map(p => <Project key={p.id} project={p} />)}
          </div>
        </section>

        <section className={`container ${styles.listSection}`}>
          <Divider label="Education" />
          <Heading as="h2">학력</Heading>
          <Rows items={EDUCATION} />
        </section>

        <section className={`container ${styles.listSection}`}>
          <Divider label="Activities" />
          <Heading as="h2">활동</Heading>
          <Rows items={ACTIVITIES} />
        </section>
      </div>
    </Shell>
  );
}
