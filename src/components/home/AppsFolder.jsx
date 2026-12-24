import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { fanY } from './folder-layout';
import { createToss } from './toss';
import styles from './FileDrawer.module.css';

// 링크 없는 장식 아이콘: 폴더 보기에서만 부채꼴 맨 앞에 끼운다 (서류철·개수에는 없음)
export const DECOR = [
  { key: 'old-icon', name: '옛 아이콘', title: '아이콘을 던져 보세요', icon: '/img/icon.webp' },
  { key: 'old-mars', name: 'MARS 옛 아이콘', title: 'MARS 옛 아이콘', icon: '/img/apps/mars.webp' },
];

// 폴더 보기의 앱 순서 (서류철은 최신 개발순 그대로). 여기 없는 앱은 뒤에 붙는다
const ORDER = ['ddingtown', 'hirilog', 'mars', 'noiton', 'tyle'];
const rank = file => {
  const i = ORDER.indexOf(file.key);
  return i < 0 ? ORDER.length : i;
};

// 펼친 간격 --gap 은 좁은 화면에서 양 끝이 잘리지 않게 FileDrawer 의 place() 가 줄인다.
// 닫히면 폴더 폭에 나란히 깊숙이 꽂히고, 열리면 가운데가 가장 높은 포물선을 따라 일정한 간격으로 펼쳐진다
function pose(t, open) {
  if (!open) return `translate(${16 * t}px, ${60 + 2 * Math.abs(t)}px) rotate(${2 * t}deg) scale(0.78)`;
  return `translate(calc(var(--gap, 86px) * ${t}), ${fanY(t)}px) rotate(${9 * t}deg) scale(0.9)`;
}

function Card({ file, hit, onPoint, drag }) {
  const point = () => onPoint(file);
  const leave = () => onPoint(null);
  const className = clsx(styles.fCard, styles.fApp, hit && styles.hit);
  const img = <img src={file.icon} alt="" draggable="false" decoding="async" />;
  if (!file.to) {
    return <span className={className} aria-hidden="true" onMouseEnter={point} onMouseLeave={leave} {...drag}>{img}</span>;
  }
  return (
    <a href={file.to} {...(file.external && { target: '_blank', rel: 'noopener noreferrer' })} className={className} aria-label={file.title} draggable="false" onMouseEnter={point} onMouseLeave={leave} onFocus={point} onBlur={leave} {...drag}>
      {img}
    </a>
  );
}

// 폴더 모드: apps 칸 하나만 폴더로. 열림은 서류철과 같은 sel 이고, 위치(left/top/--s)는 FileDrawer 의 place() 가 쓴다.
export default function AppsFolder({ cat, open, query, isHit, onToggle, onShowAll }) {
  const hits = cat.ps.filter(isHit).length;
  const count = query ? hits : cat.ps.length;
  const filesRef = useRef(null);
  const shown = [...DECOR, ...[...cat.ps].sort((a, b) => rank(a) - rank(b))];
  const [active, setActive] = useState(null);
  const tossRef = useRef(null);
  const [drag] = useState(() => ({
    onPointerDown: e => tossRef.current?.down(e),
    onPointerMove: e => tossRef.current?.move(e),
    onPointerUp: e => tossRef.current?.up(e),
    onPointerCancel: e => tossRef.current?.up(e),
    onClick: e => tossRef.current?.click(e),
  }));

  useEffect(() => {
    tossRef.current = createToss(filesRef.current, styles.dragging);
    return () => tossRef.current.destroy();
  }, []);

  // 닫으면 옮겨 둔 아이콘을 폴더 속 제자리로 돌린다
  useEffect(() => {
    if (open) return;
    setActive(null);
    tossRef.current.reset();
  }, [open]);
  return (
    <div className={styles.folder} data-folder data-open={open || undefined}>
      <div className={styles.fInner}>
        <div className={styles.fBack} />
        <ul ref={filesRef} className={styles.fFiles} inert={open ? undefined : ''} aria-label={`${cat.c} 파일`}>
          {shown.map((file, j) => {
            const t = j - (shown.length - 1) / 2;
            return (
              <li key={file.key} style={{ zIndex: 10 - Math.round(Math.abs(t) * 2), '--d': `${j * 40}ms`, '--t': t, '--pose': pose(t, open) }}>
                <Card file={file} hit={!DECOR.includes(file) && isHit(file)} onPoint={setActive} drag={drag} />
              </li>
            );
          })}
        </ul>
        <svg className={styles.fFront} viewBox="0 0 430 290" aria-hidden="true">
          <defs>
            <linearGradient id="fv-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7d7d7b" stopOpacity=".86" />
              <stop offset=".5" stopColor="#434342" stopOpacity=".95" />
              <stop offset="1" stopColor="#161616" />
            </linearGradient>
          </defs>
          <path d="M16 66 H146 C166 66 168 92 188 92 H398 C416 92 426 104 425 122 L416 256 C415 278 402 288 382 288 H48 C28 288 15 278 14 256 L2 84 C1 72 6 66 16 66 Z" fill="url(#fv-g)" stroke="#a9a9a6" strokeOpacity=".7" strokeWidth="1.2" />
        </svg>
        <button type="button" className={styles.fTrigger} aria-expanded={open} aria-label={`${cat.c} 폴더, ${count}개${query ? ' 맞음' : ''}`} onClick={onToggle} />
        <div className={styles.fFoot}>
          <p className={clsx(styles.fLabel, query && hits === 0 && styles.miss)} aria-hidden="true">
            {active ? active.title : <>{cat.c} <span>/ {String(count).padStart(2, '0')}</span></>}
          </p>
          <button type="button" className={styles.fMore} inert={open ? undefined : ''} onClick={onShowAll}>서류철에서 보기 →</button>
        </div>
      </div>
    </div>
  );
}
