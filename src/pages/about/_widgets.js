// 업데이트 카드와 GitHub 잔디. 겉모습은 styles 로 받은 클래스가 정한다.
import { useEffect, useState } from 'react';
import compact from './_widgets.module.css';

const CAL_COLORS = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
const TYPE_LABEL = { notice: '공지', update: '업데이트' };

export function ProjectUpdateCard({ styles = compact }) {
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

export function GitHubMiniCalendar({ styles = compact }) {
  const [data, setData] = useState([]);
  useEffect(() => {
    fetch('https://github-contributions-api.jogruber.de/v4/eeheueklf?y=last')
      .then(r => r.json())
      .then(json => setData(json.contributions.slice(-14)))
      .catch(() => {});
  }, []);
  if (!data.length) return null;
  const total = data.reduce((sum, d) => sum + d.count, 0);
  return (
    <div className={styles.infoCard}>
      <span className={styles.infoCardTitle}>Making Lately</span>
      <div className={styles.gridCal}>
        {data.map((d, i) => (
          <div key={i} title={`${d.date}: ${d.count}`} className={styles.gridCell} style={{ backgroundColor: CAL_COLORS[d.level] }} />
        ))}
      </div>
      <span className={styles.calFoot}>{total} contributions in the last 2 weeks</span>
    </div>
  );
}

