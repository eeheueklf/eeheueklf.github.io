// /resume 의 실시간 요소: 업데이트 카드와 GitHub 잔디. 화면에서만 보이는 섬(client:visible)으로 붙는다.
import { useEffect, useState } from 'preact/hooks';

import { ExtLink } from './links';
import styles from './Resume.module.css';

const TYPE_LABEL = { notice: '공지', update: '업데이트' };
const UPDATE_COUNT = 3;

const getJson = url => fetch(url).then(r => (r.ok ? r.json() : Promise.reject(new Error(r.status))));

// 띵타운 공지: { id, type, date(YYYY-MM-DD), title }
const fetchDdingtown = () =>
  getJson('https://ddingtown.vercel.app/api/notices').then(data =>
    data.map(n => ({ id: `ddingtown-${n.id}`, project: '띵타운', type: n.type, date: n.date, title: n.title })));

// 릴리스 시각(UTC)을 띵타운 date 와 같은 한국 날짜 YYYY-MM-DD 로 바꾼다
const toKstDate = iso => new Date(Date.parse(iso) + 9 * 3600 * 1000).toISOString().slice(0, 10);

// 릴리스 본문의 첫 줄에서 마크다운 기호를 뗀다
function firstLine(body) {
  const line = (body ?? '').split('\n').map(l => l.trim()).find(Boolean) ?? '';
  return line
    .replace(/^(#{1,6}|[-*+>]|\d+\.)\s+/, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .trim();
}

// MARS 릴리스 제목: v{버전} 뒤에 설명을 붙인다. 설명은 릴리스 이름에서 버전을 뗀 나머지, 없으면 본문 첫 줄
function marsTitle({ tag_name, name, body }) {
  const version = tag_name.replace(/^v/i, '');
  const named = (name ?? '').trim().replace(/^v/i, '');
  const rest = named.startsWith(version) ? named.slice(version.length).trim() : named;
  return [`v${version}`, rest || firstLine(body)].filter(Boolean).join(' ');
}

const fetchMars = () =>
  getJson('https://api.github.com/repos/eeheueklf/MARS/releases').then(data =>
    data.filter(r => !r.draft && !r.prerelease && r.published_at).map(r => ({
      id: `mars-${r.id}`,
      project: 'MARS',
      type: 'update',
      date: toKstDate(r.published_at),
      title: marsTitle(r),
      href: r.html_url,
    })));

// 프로젝트별 목록을 날짜 내림차순으로 합쳐 최신 3개를 고르고, 거기서 빠진 프로젝트는 최신 1개를 더한다
function pickUpdates(lists) {
  const byDate = (a, b) => b.date.localeCompare(a.date);
  const sorted = lists.map(list => [...list].sort(byDate));
  const picked = sorted.flat().sort(byDate).slice(0, UPDATE_COUNT);
  for (const [latest] of sorted) {
    if (latest && !picked.some(u => u.project === latest.project)) picked.push(latest);
  }
  return picked.sort(byDate);
}

function ProjectUpdateCard() {
  const [updates, setUpdates] = useState(null); // null = 불러오는 중
  useEffect(() => {
    // 한쪽 요청이 실패해도 다른 쪽은 보여 준다
    Promise.allSettled([fetchDdingtown(), fetchMars()]).then(results =>
      setUpdates(pickUpdates(results.map(r => (r.status === 'fulfilled' ? r.value : [])))));
  }, []);
  return (
    <div className={styles.infoCard}>
      <span className={styles.infoCardTitle}>Project update</span>
      {!updates?.length ? (
        <span className={styles.updateLoading}>{updates ? '업데이트를 불러오지 못했습니다' : '불러오는 중...'}</span>
      ) : (
        updates.map(u => (
          <div key={u.id} className={styles.updateItem}>
            <div className={styles.updateMeta}>
              <span className={styles.updateProject}>{u.project}</span>
              <span className={styles.updateType}>{TYPE_LABEL[u.type] ?? u.type}</span>
              <span className={styles.updateDate}>{u.date}</span>
            </div>
            {u.href
              ? <ExtLink href={u.href} className={styles.updateTitle}>{u.title}</ExtLink>
              : <span className={styles.updateTitle}>{u.title}</span>}
          </div>
        ))
      )}
    </div>
  );
}

// 날짜순 기여 목록을 주(일요일 시작) 단위 열로 묶는다. 첫 주의 빈 요일은 null 로 채운다
function toWeeks(days) {
  const cells = [...Array(new Date(`${days[0].date}T00:00:00Z`).getUTCDay()).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  // 달이 바뀌는 주에 월 이름을 단다. 첫 열은 다음 월 이름과 겹치지 않을 때만, 끝의 세 열은 종이 밖으로 넘치므로 달지 않는다
  let prev = -1;
  return weeks.map((week, w) => {
    const month = Number(week.find(Boolean).date.slice(5, 7));
    const changed = month !== prev;
    prev = month;
    const next = weeks[w + 2]?.find(Boolean);
    const roomy = w > 0 ? w < weeks.length - 3 : next && Number(next.date.slice(5, 7)) === month;
    return { days: week, month: changed && roomy ? month : null };
  });
}

function GitHubCalendar() {
  const [days, setDays] = useState([]);
  useEffect(() => {
    fetch('https://github-contributions-api.jogruber.de/v4/eeheueklf?y=last')
      .then(r => r.json())
      .then(json => setDays(json.contributions))
      .catch(() => {});
  }, []);
  if (!days.length) return null;
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const summary = `최근 1년 기여 ${total.toLocaleString('ko-KR')}회`;
  return (
    <div className={styles.calendar}>
      <div className={styles.calHead}>
        <span className={styles.infoCardTitle}>Making Lately</span>
        <span className={styles.calTotal}>최근 1년 기여 <b>{total.toLocaleString('ko-KR')}</b>회</span>
      </div>
      <div className={styles.calGrid} role="img" aria-label={`GitHub ${summary}`}>
        {toWeeks(days).map((week, w) => (
          <div key={w} className={styles.calWeek}>
            <span className={styles.calMonth}>{week.month && `${week.month}월`}</span>
            {week.days.map((d, i) => (
              d
                ? <span key={i} className={styles.calCell} data-level={d.level} title={`${d.date} · ${d.count}회`} />
                : <span key={i} className={styles.calCell} data-level="none" />
            ))}
          </div>
        ))}
      </div>
      <div className={styles.calFoot}>
        <span>적음</span>
        <span className={styles.calLegend}>
          {[0, 1, 2, 3, 4].map(level => <span key={level} className={styles.calCell} data-level={level} />)}
        </span>
        <span>많음</span>
      </div>
    </div>
  );
}

// 인쇄·PDF 에는 없다 (Resume.module.css 의 .status 가 인쇄 때 숨긴다)
export default function LiveStatus() {
  return (
    <div className={styles.status}>
      <ProjectUpdateCard />
      <GitHubCalendar />
    </div>
  );
}
