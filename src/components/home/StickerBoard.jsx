import { useEffect, useRef, useState } from 'preact/hooks';
import clsx from 'clsx';
import styles from './StickerBoard.module.css';

// 표지에 앱 아이콘 스티커를 붙였다 뗀다. 붙인 자리는 이 브라우저(localStorage)에만 남는다.
// 자리는 표지 안에서 x 는 폭에 대한 비율, y 는 px (표지 높이는 늘 340px).
const STORE_KEY = 'home-stickers';
const MAX = 16;
const SIZE = 62;
const COVER_H = 340;
const EDGE = 32;
const TOP = 66;
const DRAG_START = 4;
// 이만큼 당기면 다 떨어진다. 접힌 선은 당긴 거리의 FOLD 배만큼 따라온다
const PEEL_OFF = 54;
const FOLD = 0.6;
const FALL_MS = 450;
const KEY_STEP = 8;
// 처음 온 사람에게 붙이고 뗄 수 있다는 것을 보여 주는 한 장
const FIRST = [{ id: 'first', key: 'ddingtown', x: 0.88, y: 242, r: 10 }];

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const newTilt = () => Math.round(Math.random() * 28 - 14);

function load(keys) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (!Array.isArray(saved)) return FIRST;
    return saved.filter(s => keys.has(s.key) && [s.x, s.y, s.r].every(Number.isFinite)).slice(0, MAX);
  } catch {
    return FIRST;
  }
}

function save(stickers) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(stickers)); } catch {}
}

const stick = (s, x, y, w) => ({ ...s, x: clamp(x, EDGE, w - EDGE) / w, y: clamp(y, TOP, COVER_H - EDGE) });

// 눌러서 붙일 때의 자리: 최근 글 구멍·로고·글자·이미 붙인 스티커를 되도록 피한다
function freeSpot(stickers, w) {
  let best = null;
  for (let i = 0; i < 60; i++) {
    const x = EDGE + Math.random() * (w - EDGE * 2);
    const y = TOP + Math.random() * (COVER_H - TOP - EDGE);
    const covers = [
      Math.abs(x - w / 2) < 175 && y > 85 && y < 240,
      x < 230 && y > 235,
      x > w - 200 && y > 235,
      x > w - 145 && y < 135,
    ].filter(Boolean).length;
    const near = stickers.filter(s => Math.hypot(s.x * w - x, s.y - y) < SIZE).length;
    const cost = covers * 2 + near;
    if (!best || cost < best.cost) best = { x, y, cost };
    if (cost === 0) break;
  }
  return best;
}

// 당긴 방향(n)의 반대쪽 가장자리부터 접힌다. 접힌 선 앞은 그대로, 뒤는 선을 기준으로 뒤집어 흰 뒷면으로 그린다
function foldOf(peel) {
  const { nx, ny } = peel;
  const t = -(Math.abs(nx) + Math.abs(ny)) * SIZE * 0.46 + peel.d * FOLD;
  const half = side => {
    const c = SIZE / 2;
    const L = SIZE * 3;
    const [ax, ay] = [c + nx * t, c + ny * t];
    return `polygon(${[
      [ax - ny * L, ay + nx * L], [ax + ny * L, ay - nx * L],
      [ax + ny * L + side * nx * L, ay - nx * L + side * ny * L], [ax - ny * L + side * nx * L, ay + nx * L + side * ny * L],
    ].map(([x, y]) => `${x}px ${y}px`).join(',')})`;
  };
  return {
    front: { clipPath: half(1) },
    back: {
      clipPath: half(-1),
      transform: `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${2 * t * nx},${2 * t * ny})`,
    },
  };
}

export default function StickerBoard({ icons }) {
  const [stickers, setStickers] = useState(null);
  const [drag, setDrag] = useState(null);
  const [falling, setFalling] = useState([]);
  const layerRef = useRef(null);
  const listRef = useRef([]);
  const dragRef = useRef(null);
  const stopRef = useRef(() => {});
  const skipClick = useRef(false);
  const iconOf = key => icons.find(icon => icon.key === key);

  // 붙인 자리는 서버가 모르니 화면에 붙은 뒤에 읽는다
  useEffect(() => {
    listRef.current = load(new Set(icons.map(icon => icon.key)));
    setStickers(listRef.current);
    return () => stopRef.current();
  }, []);

  function commit(next) {
    listRef.current = next;
    setStickers(next);
    save(next);
  }

  function update(next) {
    dragRef.current = next;
    setDrag(next);
  }

  function pointIn(e) {
    const r = layerRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width };
  }

  function drop(sticker, x, y) {
    const id = newId();
    setFalling(list => [...list, { ...sticker, id, px: x, py: y }]);
    setTimeout(() => setFalling(list => list.filter(s => s.id !== id)), FALL_MS);
  }

  function begin(e, start) {
    if (e.button !== 0 || !e.isPrimary || dragRef.current) return;
    const p = pointIn(e);
    update({ ...start, pointer: e.pointerId, sx: p.x, sy: p.y, x: p.x, y: p.y });

    const move = ev => {
      const d = dragRef.current;
      if (ev.pointerId !== d.pointer) return;
      const { x, y } = pointIn(ev);
      const dx = x - d.sx;
      const dy = y - d.sy;
      const dist = Math.hypot(dx, dy);
      if (d.phase === 'lifted') update({ ...d, x: x - d.ox, y: y - d.oy });
      else if (d.phase === 'sheet') {
        if (dist >= DRAG_START) update({ ...d, phase: 'lifted', ox: 0, oy: 0, x, y });
      } else if (dist >= PEEL_OFF) update({ ...d, phase: 'lifted', peel: null, x: x - d.ox, y: y - d.oy });
      else update({ ...d, peel: dist < 2 ? null : { nx: dx / dist, ny: dy / dist, d: dist } });
    };
    const finish = ev => {
      const d = dragRef.current;
      if (ev.pointerId !== d.pointer) return;
      stopRef.current();
      if (d.phase !== 'lifted') return;
      // 스티커 종이 위에 도로 놓으면 뒤따르는 click 이 한 장 더 붙이지 않게
      skipClick.current = true;
      setTimeout(() => { skipClick.current = false; });
      const w = layerRef.current.clientWidth;
      const others = listRef.current.filter(s => s.id !== d.sticker.id);
      if (ev.type === 'pointercancel') return;
      const onCover = d.x > 0 && d.x < w && d.y > 20 && d.y < COVER_H;
      if (onCover) commit([...others, { ...stick(d.sticker, d.x, d.y, w), id: newId() }]);
      else {
        drop(d.sticker, d.x, d.y);
        if (others.length !== listRef.current.length) commit(others);
      }
    };
    stopRef.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      update(null);
      stopRef.current = () => {};
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  }

  const full = (stickers?.length ?? 0) >= MAX;

  function fromSheet(e, key) {
    if (full) return;
    begin(e, { phase: 'sheet', sticker: { id: 'new', key, r: newTilt() } });
  }

  function fromCover(e, sticker) {
    const p = pointIn(e);
    begin(e, { phase: 'stuck', sticker, ox: p.x - sticker.x * p.w, oy: p.y - sticker.y });
  }

  // 끌지 않고 누르면(키보드 포함) 빈자리에 알아서 붙인다
  function onSheetClick(key) {
    if (skipClick.current || full) return;
    const w = layerRef.current.clientWidth;
    const { x, y } = freeSpot(listRef.current, w);
    commit([...listRef.current, stick({ id: newId(), key, r: newTilt() }, x, y, w)]);
  }

  // 키보드: 화살표로 옮기고 Delete 로 뗀다. 홈의 칸·쪽 넘기기 단축키로 새지 않게 막는다
  function onStickerKey(e, sticker) {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const w = layerRef.current.clientWidth;
    if (by) commit(listRef.current.map(s => (s.id === sticker.id ? stick(s, s.x * w + by[0] * KEY_STEP, s.y + by[1] * KEY_STEP, w) : s)));
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      drop(sticker, sticker.x * w, sticker.y);
      commit(listRef.current.filter(s => s.id !== sticker.id));
    } else return;
    e.preventDefault();
    e.stopPropagation();
  }

  function clearAll() {
    const w = layerRef.current.clientWidth;
    listRef.current.forEach(s => drop(s, s.x * w, s.y));
    commit([]);
  }

  const face = (key, peel) => {
    const src = iconOf(key).icon;
    const fold = peel && foldOf(peel);
    return (
      <>
        <span className={styles.front} style={fold?.front}><img src={src} alt="" draggable={false} /></span>
        {fold && <span className={styles.back} style={fold.back}><img src={src} alt="" draggable={false} /></span>}
      </>
    );
  };

  const lifted = drag?.phase === 'lifted' ? drag : null;
  return (
    <>
      <div ref={layerRef} className={styles.layer}>
        {stickers?.map(s => {
          if (lifted?.sticker.id === s.id) return null;
          const peel = drag?.sticker.id === s.id ? drag.peel : null;
          // 접히는 방향은 스티커가 기울어진 만큼 되돌려 계산한다
          const a = (-s.r * Math.PI) / 180;
          const turned = peel && { ...peel, nx: peel.nx * Math.cos(a) - peel.ny * Math.sin(a), ny: peel.nx * Math.sin(a) + peel.ny * Math.cos(a) };
          return (
            <button
              key={s.id}
              type="button"
              className={clsx(styles.sticker, styles.stuck, turned && styles.peeling)}
              style={{ left: `${s.x * 100}%`, top: `${s.y}px`, '--r': `${s.r}deg` }}
              aria-label={`${iconOf(s.key).name} 스티커. 화살표로 옮기고 Delete 로 떼기`}
              onPointerDown={e => fromCover(e, s)}
              onKeyDown={e => onStickerKey(e, s)}
            >
              {face(s.key, turned)}
            </button>
          );
        })}
        {falling.map(s => (
          <span key={s.id} className={clsx(styles.sticker, styles.falling)} style={{ left: `${s.px}px`, top: `${s.py}px`, '--r': `${s.r}deg` }} aria-hidden="true">{face(s.key)}</span>
        ))}
        {lifted && (
          <span className={clsx(styles.sticker, styles.lifted)} style={{ transform: `translate(${lifted.x}px, ${lifted.y}px) rotate(${lifted.sticker.r}deg) scale(1.14)` }} aria-hidden="true">
            {face(lifted.sticker.key)}
          </span>
        )}
      </div>
      <div className={styles.sheet} role="group" aria-label="스티커">
        <div className={styles.icons}>
          {icons.map(icon => (
            <button key={icon.key} type="button" disabled={full} aria-label={`${icon.name} 스티커 붙이기`} onPointerDown={e => fromSheet(e, icon.key)} onClick={() => onSheetClick(icon.key)}>
              <img src={icon.icon} alt="" draggable={false} loading="lazy" />
            </button>
          ))}
        </div>
        <p className={styles.note}>
          <span role="status">{full ? '표지가 가득 찼어요' : '스티커를 끌어다 표지에 붙여 보세요'}</span>
          {stickers?.length > 0 && <button type="button" onClick={clearAll}>모두 떼기</button>}
        </p>
      </div>
    </>
  );
}
