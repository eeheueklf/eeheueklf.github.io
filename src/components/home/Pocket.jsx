import clsx from 'clsx';
import styles from './Pocket.module.css';

// 닫힌 칸에 비치는 종이: 흰 종이, 몇 칸만 무늬 (필름 뒤에서 흐려지므로 선 1px 이상·간격 10px 이상)
const PEEK_PAPERS = {
  개발기록: 'linear-gradient(#f3dc8a 0 6px, #fff 6px)',
  공부노트: 'linear-gradient(90deg, transparent 30px, #f3bfc0 30px 31px, transparent 31px), repeating-linear-gradient(#fff 0 9px, #bcd3ea 9px 10px)',
  포트폴리오: 'linear-gradient(#2a2b2b 0 6px, #fff 6px)',
};

// 칸의 옆면·비치는 종이·필름 (빈 칸도 같은 모양)
const POCKET_FACE = (
  <>
    <div className={clsx(styles['fh-side'], styles['is-l'])} aria-hidden="true"><i /><i /><i /></div>
    <div className={clsx(styles['fh-side'], styles['is-r'])} aria-hidden="true"><i /><i /><i /></div>
    <div className={styles['fh-peek']} data-paper-slot aria-hidden="true">
      <span />
    </div>
    <div className={styles['fh-film']} aria-hidden="true" />
  </>
);

// 안 눌리는 빈 칸. index 는 서류철에서 몇 번째 자리인지 (탭의 가로 위치)
export function BlankPocket({ index }) {
  return (
    <section className={styles['fh-pocket']} style={{ '--i': index, '--p': '#fff' }} aria-hidden="true">
      {POCKET_FACE}
      <span className={clsx(styles['fh-tab'], styles['is-blank'])}><span><b /></span></span>
    </section>
  );
}

// 칸 하나: 탭을 누르면 펼쳐지고 안에 children(종이들)이 보인다. 펼친 높이는 pocket-spring.js 가 openRef 에 쓴다
export function Pocket({ index, id, name, count, open, miss, openRef, onToggle, children }) {
  return (
    <section
      className={clsx(styles['fh-pocket'], open && styles['is-open'])}
      style={{ '--i': index, '--p': PEEK_PAPERS[name] ?? '#fff' }}
    >
      {POCKET_FACE}
      <button
        type="button"
        className={clsx(styles['fh-tab'], miss && styles['is-miss'])}
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
      >
        <span><b>{name}{count && <em>{count}</em>}</b></span>
      </button>
      <div ref={openRef} className={styles['fh-open']} data-pull-pocket data-pull-open={open ? '' : undefined} id={id}>
        <div className={styles['fh-clip']}>
          <div className={styles['fh-papers']} onPointerMove={tilt}>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

// 종이에 포인터를 올리면 포인터 쪽만 들린다 (모양은 Papers.module.css)
function tilt(e) {
  const sheet = e.target.closest('[data-pull]');
  if (!sheet) return;
  const r = sheet.getBoundingClientRect();
  sheet.style.setProperty('--tilt', ((e.clientX - r.left) / r.width) * 2 - 1);
}
