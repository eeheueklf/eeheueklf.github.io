import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { HOME_LAYOUT_IDS, sanitizeLayout } from '@/src/lib/home-layout.mjs';
import styles from './LayoutEditor.module.css';

// 홈 편집 모드는 개발 서버(yarn dev)에서만 켜진다. 저장하면 개발 서버가 src/data/home-layout.json 에 쓰고,
// 그 파일을 커밋해 main 에 올리면 배포된 홈에도 같은 배치가 나온다. 빌드에는 편집 코드가 들어가도 켜지지 않는다.
export const EDITOR_ENABLED = import.meta.env.DEV;

const SAVE_URL = '/__home-layout';

// 편집 모드에서 옮길 수 있는 요소의 이름 (요소 위 이름표와 도구 막대 목록에 쓴다)
const NAMES = {
  status: '현재 칸 표시',
  hint: '단축키 안내',
  search: '검색창',
  label: 'HIRI.LOG 라벨',
  index: '표지 정보',
  detail: '아래 설명줄',
};

// saved: 저장된 배치 { id: { x, y } }. item(id, className) 을 옮길 요소에 펼쳐 넣는다.
export function useLayoutEditor(saved) {
  const baseline = useRef(sanitizeLayout(saved));
  const [layout, setLayout] = useState(baseline.current);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const drag = useRef(null);
  const dirty = JSON.stringify(layout) !== JSON.stringify(baseline.current);

  // 저장하지 않은 배치가 있으면 떠나기 전에 묻는다
  useEffect(() => {
    if (!dirty) return;
    const warn = e => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const move = (id, x, y) => setLayout(prev => sanitizeLayout({ ...prev, [id]: { x, y } }));

  // interactive: 검색창처럼 눌러야 하는 요소. 나머지는 옮긴 뒤 클릭이 통과해, 탭·종이 위에 놓여도 길을 막지 않는다
  function item(id, className, interactive = false) {
    const { x = 0, y = 0 } = layout[id] ?? {};
    const moved = x || y;
    const style = moved ? { translate: `${x}px ${y}px` } : undefined;
    if (!editing) return { className, style: moved && !interactive ? { ...style, pointerEvents: 'none' } : style };
    return {
      // 편집 중에는 0, 0 이라도 translate 를 줘서 이름표(::after)가 이 요소를 기준으로 붙게 한다
      style: { translate: `${x}px ${y}px` },
      className: clsx(className, styles.editable, selected === id && styles.selected),
      'data-edit-id': id,
      'data-edit-name': NAMES[id],
      tabIndex: 0,
      title: `${NAMES[id]} — 끌어서 옮기기 · 화살표 1px, Shift+화살표 10px`,
      onFocus() { setSelected(id); },
      onPointerDown(e) {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.focus({ preventScroll: true });
        drag.current = { id, dx: e.clientX - x, dy: e.clientY - y };
      },
      onPointerMove(e) {
        const d = drag.current;
        if (d?.id === id) move(id, e.clientX - d.dx, e.clientY - d.dy);
      },
      onPointerUp() { drag.current = null; },
      onPointerCancel() { drag.current = null; },
      // 편집 중에는 링크·버튼·표지 닫기 같은 원래 동작을 막는다
      onClickCapture(e) { e.preventDefault(); e.stopPropagation(); },
      onKeyDown(e) {
        const step = e.shiftKey ? 10 : 1;
        const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        e.stopPropagation();
        if (!delta) return;
        e.preventDefault();
        move(id, x + delta[0], y + delta[1]);
      },
    };
  }

  async function save() {
    setStatus('저장 중…');
    try {
      const res = await fetch(SAVE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(layout),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      baseline.current = layout;
      exit();
    } catch (err) {
      setStatus(`저장하지 못했어요 (${err.message})`);
    }
  }

  function exit() {
    setEditing(false);
    setSelected(null);
    setStatus('');
  }

  function cancel() {
    setLayout(baseline.current);
    exit();
  }

  const pick = id => document.querySelector(`[data-edit-id="${id}"]`)?.focus({ preventScroll: true });

  const toolbar = EDITOR_ENABLED && (
    <div className={styles.toolbar} role="toolbar" aria-label="홈 배치 편집">
      <div className={styles.head}>
        <span className={styles.badge}>DEV</span>
        <strong>홈 배치 편집</strong>
        {editing ? (
          <>
            <button type="button" onClick={() => setLayout({})}>모두 원위치</button>
            <button type="button" onClick={cancel}>취소</button>
            <button type="button" className={styles.primary} onClick={save} disabled={!dirty}>저장하고 끝내기</button>
          </>
        ) : (
          <button type="button" className={styles.primary} onClick={() => setEditing(true)}>편집 시작</button>
        )}
      </div>
      {editing && (
        <>
          <p className={styles.note}>
            {status || (dirty ? '저장하지 않은 변경이 있어요.' : '초록 점선 요소만 옮길 수 있어요. 끌거나, 고른 뒤 화살표 키로.')}
          </p>
          <div className={styles.chips} aria-label="옮길 수 있는 요소">
            {HOME_LAYOUT_IDS.map(id => (
              <button key={id} type="button" className={clsx(styles.chip, selected === id && styles.chipOn)} onClick={() => pick(id)}>
                {NAMES[id]}{layout[id] ? ' •' : ''}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );

  return { editing, item, toolbar };
}
