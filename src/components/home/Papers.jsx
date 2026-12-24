import clsx from 'clsx';
import { PAPERS_PER_PAGE, plain } from './cabinet';
import base from './FileDrawer.module.css';
import styles from './Papers.module.css';

const FOLD_STEP = 4;
const FOLDS = 3;

// 이력서 칸의 A4 종이. children: 이력서 미리보기
export function ResumeSheet({ docRef, children }) {
  return (
    <>
      {/* 이력서 안에도 링크가 있어 a 로 감싸면 a 가 겹친다 (브라우저가 HTML 을 고쳐 hydration 이 깨진다). 링크는 종이 위에 덮는다 */}
      <div ref={docRef} data-pull className={clsx(styles['fh-sheet'], styles['fh-doc'])}>
        <div className={styles['fh-doc-scale']} aria-hidden="true" inert>
          {children}
        </div>
        <a href="/about" draggable={false} data-pull-link className={styles['fh-doc-link']} aria-label="이력서 전체 보기" />
        <span className={styles['fh-preview']} data-preview aria-hidden="true"><i /></span>
      </div>
      <div className={styles['fh-last']} />
    </>
  );
}

// 칸 하나에 쌓인 글 종이들. 지난 쪽은 위로 FOLDS 줄까지 접히고, 다음 쪽은 맨 아래 뭉치(fh-last) 밑에 숨어 있다가 올라온다.
// prevPage: 바로 앞에 그린 쪽. tall: 제목이 두 줄인 글의 key (stage-layout.js)
export function Papers({ files, page, prevPage, tall, isHit, onPage }) {
  const n = files.length;
  const from = page * PAPERS_PER_PAGE;
  const to = Math.min(from + PAPERS_PER_PAGE, n);
  const fold = Math.min(from, FOLDS) * FOLD_STEP;
  const prevFrom = prevPage * PAPERS_PER_PAGE;
  const back = from < prevFrom;
  const inPage = (i, start) => i >= start && i < start + PAPERS_PER_PAGE;
  // 두 줄 제목이 앞에 몇 장 있는지 (--x × 한 줄 높이만큼 더 내려간다)
  const tallIn = (a, b) => files.slice(a, b).filter(file => tall.has(file.key)).length;
  const placeOf = i => {
    if (i < from) return { '--f': Math.max(0, i - from + FOLDS) * FOLD_STEP, '--s': 0, '--x': 0 };
    if (i < to) return { '--f': fold, '--s': i - from, '--x': tallIn(from, i) };
    return { '--f': fold + 12, '--s': to - from, '--x': tallIn(from, to) };
  };
  const range = <s>{from + 1}–{to} / {n}</s>;

  return (
    <div className={styles['fh-pile']} style={{ '--f': fold, '--s': to - from, '--x': tallIn(from, to) }}>
      {from > 0 && (
        <button
          type="button"
          className={styles['fh-fold']}
          style={{ height: `${fold + 10}px` }}
          onClick={() => onPage(page - 1)}
          aria-label={`이전 쪽 (${from - PAPERS_PER_PAGE + 1}–${from})`}
        />
      )}
      {files.map((file, i) => {
        const away = i < from || i >= to;
        return (
          <a
            key={file.key}
            href={file.to}
            draggable={false}
            data-pull
            data-paper
            className={clsx(
              styles['fh-sheet'], base['fh-px'], isHit(file) && styles['is-hit'], tall.has(file.key) && styles['is-tall'],
              i < from && styles['is-folded'], i >= to && styles['is-after'],
              back && inPage(i, prevFrom) && styles['is-leaving'],
              !inPage(i, from) && !inPage(i, prevFrom) && styles['is-jump'],
            )}
            style={{ ...placeOf(i), '--d': `${back ? (PAPERS_PER_PAGE - 1 - (i % PAPERS_PER_PAGE)) * 6 : (i % PAPERS_PER_PAGE) * 18}ms` }}
            inert={away}
            aria-hidden={away || undefined}
            {...(file.external && { target: '_blank', rel: 'noopener noreferrer' })}
          >
            <span className={styles['fh-no']}>{file.num}</span>
            <span className={styles['fh-title']} data-key={file.key} data-paper-title>{plain(file.title)}</span>
            {file.fresh && <span className={styles['fh-new']}>NEW</span>}
            <span className={styles['fh-date']}>{file.side}</span>
            {file.preview && (
              <span className={styles['fh-preview']} data-preview aria-hidden="true">
                <span>{file.preview}</span>
                <i />
              </span>
            )}
          </a>
        );
      })}
      <div className={styles['fh-last']}>
        {to < n ? (
          <button type="button" className={styles['fh-nx']} onClick={() => onPage(page + 1)}>
            <u>PAGE</u>
            {`다음 ${Math.min(PAPERS_PER_PAGE, n - to)}편 →`}
            {range}
          </button>
        ) : (
          <span className={styles['fh-nx']}>
            <u>PAGE</u>
            {range}
          </span>
        )}
      </div>
    </div>
  );
}
