import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import styles from './FileDrawer.module.css';

const DRAG_START = 4;

// 링크 없는 장식 아이콘: 폴더 보기에서만 부채꼴 맨 앞에 끼운다 (서류철·개수에는 없음)
const DECOR = [
  { key: 'old-icon', title: '아이콘을 끌어서 옮겨 보세요', icon: '/img/icon.png' },
  { key: 'old-mars', title: 'MARS 옛 아이콘', icon: '/img/apps/mars.png' },
];

// 폴더 보기의 앱 순서 (서류철은 최신 개발순 그대로). 여기 없는 앱은 뒤에 붙는다
const ORDER = ['ddingtown', 'hirilog', 'mars', 'noiton', 'tyle'];
const rank = file => {
  const i = ORDER.indexOf(file.key);
  return i < 0 ? ORDER.length : i;
};

// 펼친 아이콘을 끌어 옮긴다. 옮긴 만큼은 translate 에 쓰고(펼친 자세 transform 과 따로), 끌었으면 놓을 때 링크를 열지 않는다
const drag = {
  onPointerDown(e) {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const s = Number(el.closest(`.${styles.folder}`).style.getPropertyValue('--s')) || 1;
    el.drag = { s, x: e.clientX, y: e.clientY, dx: el.drag?.dx ?? 0, dy: el.drag?.dy ?? 0, moved: false };
  },
  onPointerMove(e) {
    const d = e.currentTarget.drag;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const mx = e.clientX - d.x;
    const my = e.clientY - d.y;
    if (!d.moved && Math.hypot(mx, my) < DRAG_START) return;
    d.moved = true;
    e.currentTarget.classList.add(styles.dragging);
    e.currentTarget.style.translate = `${d.dx + mx / d.s}px ${d.dy + my / d.s}px`;
  },
  onPointerUp(e) {
    const el = e.currentTarget;
    const d = el.drag;
    el.classList.remove(styles.dragging);
    if (!d?.moved) return;
    d.dx += (e.clientX - d.x) / d.s;
    d.dy += (e.clientY - d.y) / d.s;
  },
  onClick(e) {
    if (e.currentTarget.drag?.moved) e.preventDefault();
  },
};

// 닫히면 폴더 폭에 나란히 깊숙이 꽂히고, 열리면 가운데가 가장 높은 포물선을 따라 일정한 간격으로 펼쳐진다
function pose(t, open) {
  if (!open) return `translate(${16 * t}px, ${60 + 2 * Math.abs(t)}px) rotate(${2 * t}deg) scale(0.78)`;
  return `translate(${86 * t}px, ${-150 + 7 * t * t}px) rotate(${9 * t}deg) scale(0.9)`;
}

function Card({ file, hit, onPoint }) {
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

  // 닫으면 옮겨 둔 아이콘을 폴더 속 제자리로 돌린다
  useEffect(() => {
    if (open) return;
    setActive(null);
    filesRef.current.querySelectorAll(`.${styles.fApp}`).forEach(el => {
      el.drag = null;
      el.style.translate = '';
    });
  }, [open]);
  return (
    <div className={styles.folder} data-open={open || undefined}>
      <div className={styles.fInner}>
        <div className={styles.fBack} />
        <ul ref={filesRef} className={styles.fFiles} inert={open ? undefined : ''} aria-label={`${cat.c} 파일`}>
          {shown.map((file, j) => {
            const t = j - (shown.length - 1) / 2;
            return (
              <li key={file.key} style={{ zIndex: 10 - Math.round(Math.abs(t) * 2), '--d': `${j * 40}ms`, '--t': t, '--pose': pose(t, open) }}>
                <Card file={file} hit={!DECOR.includes(file) && isHit(file)} onPoint={setActive} />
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
