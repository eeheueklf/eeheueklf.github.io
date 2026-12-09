// 업데이트 카드와 GitHub 잔디. 겉모습은 styles 로 받은 클래스가 정한다.
import { useEffect, useState } from 'react';

const TYPE_LABEL = { notice: '공지', update: '업데이트' };

export function ProjectUpdateCard({ styles }) {
  const [notices, setNotices] = useState([]);
  useEffect(() => {
    fetch('https://ddingtown.vercel.app/api/notices')
      .then(r => r.json())
      .then(data => setNotices(data.slice(0, 3)))
      .catch(() => {});
  }, []);
  return (
    <div className={styles.infoCard}>
      <span className={styles.infoCardTitle}>Project update</span>
      {notices.length === 0 ? (
        <span className={styles.updateLoading}>불러오는 중...</span>
      ) : (
        notices.map(n => (
          <div key={n.id} className={styles.updateItem}>
            <div className={styles.updateMeta}>
              <span className={styles.updateType}>{TYPE_LABEL[n.type] ?? n.type}</span>
              <span className={styles.updateDate}>{n.date}</span>
            </div>
            <span className={styles.updateTitle}>{n.title}</span>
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

export function GitHubCalendar({ styles }) {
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
