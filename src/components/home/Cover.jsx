import clsx from 'clsx';
import { plain } from './cabinet';
import base from './FileDrawer.module.css';
import styles from './Cover.module.css';

// 표지 구멍의 물결 테두리. Cover.module.css 의 .fh-grip clip-path 와 같은 점들이다
const GRIP_POINTS = '42.0,2.0 45.6,2.1 49.2,2.4 52.8,2.9 56.4,3.4 60.0,3.9 63.6,4.3 67.2,4.5 70.8,4.5 74.4,4.3 78.0,3.9 81.6,3.4 85.2,2.9 88.8,2.4 92.4,2.1 96.0,2.0 99.6,2.1 103.2,2.4 106.8,2.9 110.4,3.4 114.0,3.9 117.6,4.3 121.2,4.5 124.8,4.5 128.4,4.3 132.0,3.9 135.6,3.4 139.2,2.9 142.8,2.4 146.4,2.1 150.0,2.0 153.6,2.1 157.2,2.4 160.8,2.9 164.4,3.4 168.0,3.9 171.6,4.3 175.2,4.5 178.8,4.5 182.4,4.3 186.0,3.9 189.6,3.4 193.2,2.9 196.8,2.4 200.4,2.1 204.0,2.0 207.6,2.1 211.2,2.4 214.8,2.9 218.4,3.4 222.0,3.9 225.6,4.3 229.2,4.5 232.8,4.5 236.4,4.3 240.0,3.9 243.6,3.4 247.2,2.9 250.8,2.4 254.4,2.1 258.0,2.0 258.0,2.0 263.5,2.4 268.9,3.4 274.1,5.1 279.0,7.5 283.6,10.5 287.7,14.0 291.3,18.0 294.4,22.5 296.8,27.3 298.6,32.4 299.6,37.6 300.0,43.0 299.6,48.4 298.6,53.6 296.8,58.7 294.4,63.5 291.3,68.0 287.7,72.0 283.6,75.5 279.0,78.5 274.1,80.9 268.9,82.6 263.5,83.6 258.0,84.0 258.0,84.0 254.4,84.3 250.8,85.3 247.2,86.8 243.6,88.4 240.0,90.0 236.4,91.2 232.8,91.9 229.2,91.9 225.6,91.2 222.0,90.0 218.4,88.4 214.8,86.8 211.2,85.3 207.6,84.3 204.0,84.0 200.4,84.3 196.8,85.3 193.2,86.8 189.6,88.4 186.0,90.0 182.4,91.2 178.8,91.9 175.2,91.9 171.6,91.2 168.0,90.0 164.4,88.4 160.8,86.8 157.2,85.3 153.6,84.3 150.0,84.0 146.4,84.3 142.8,85.3 139.2,86.8 135.6,88.4 132.0,90.0 128.4,91.2 124.8,91.9 121.2,91.9 117.6,91.2 114.0,90.0 110.4,88.4 106.8,86.8 103.2,85.3 99.6,84.3 96.0,84.0 92.4,84.3 88.8,85.3 85.2,86.8 81.6,88.4 78.0,90.0 74.4,91.2 70.8,91.9 67.2,91.9 63.6,91.2 60.0,90.0 56.4,88.4 52.8,86.8 49.2,85.3 45.6,84.3 42.0,84.0 42.0,84.0 36.5,83.6 31.1,82.6 25.9,80.9 21.0,78.5 16.4,75.5 12.3,72.0 8.7,68.0 5.6,63.5 3.2,58.7 1.4,53.6 0.4,48.4 0.0,43.0 0.4,37.6 1.4,32.4 3.2,27.3 5.6,22.5 8.7,18.0 12.3,14.0 16.4,10.5 21.0,7.5 25.9,5.1 31.1,3.4 36.5,2.4 42.0,2.0';

// 서류철 표지. children: 로고 옆에 적는 지금 칸 설명. 빈 데를 누르면 열린 칸이 닫히고, 구멍의 종이는 최근 글로 간다
export default function Cover({ newest, closed, onClose, children }) {
  return (
    <div className={styles['fh-cover']}>
      <div className={clsx(styles['fh-cover-paper'], base['fh-px'])} aria-hidden="true">
        <span>{newest?.num.replace('No.', '')}</span>
      </div>
      <div className={styles['fh-cover-edge']} aria-hidden="true" onClick={onClose} />
      <div className={styles['fh-cover-face']} onClick={onClose}>
        <h1 className={styles['fh-logo']}>HIRI.LOG</h1>
        <p className={styles['fh-meta']} role="status">
          {children}
        </p>
      </div>
      <button type="button" className={styles['fh-toggle']} aria-label="서류철 닫기" disabled={closed} onClick={onClose} />
      {newest && (
        <a className={styles['fh-grip']} href={newest.to} draggable={false} data-pull aria-label={`최근 글: ${plain(newest.title)}`}>
          <span className={clsx(styles['fh-grip-paper'], base['fh-px'])}>
            <small>{newest.num}, {newest.side}</small>
            <b>{plain(newest.title)}</b>
            <span className={styles['fh-grip-more']} data-preview aria-hidden="true">
              <span>{newest.preview}</span>
              <i />
            </span>
          </span>
          <svg aria-hidden="true" width="300" height="96" viewBox="0 0 300 96">
            <defs>
              <filter id="fh-gs" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="3" /></filter>
            </defs>
            <polygon points={GRIP_POINTS} fill="none" stroke="#000" stroke-opacity=".34" stroke-width="7" transform="translate(0 2)" filter="url(#fh-gs)" />
          </svg>
        </a>
      )}
    </div>
  );
}
