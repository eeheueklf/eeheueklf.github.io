import styles from './Toolbar.module.css';

// 위쪽 막대: 이름, 단축키 안내, 보기 방식, 글 찾기
export default function Toolbar({ mode, query, noHit, searchRef, onDrawer, onFolder, onSearch, onEnter, onClose }) {
  function onKeyDown(e) {
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (query) onSearch('');
      else {
        e.currentTarget.blur();
        onClose();
      }
    } else if (e.key === 'Enter') onEnter();
  }

  return (
    <header className={styles['fh-bar']}>
      <p className={styles['fh-brand']}><b>HIRI.LOG</b> · 개발자</p>
      <div className={styles['fh-keys']}>{mode === 'folder' ? '/ 찾기 · Esc 닫기' : '종이 끌어 올려 미리보기 · ←→ 칸 · ↑↓ 쪽 · / 찾기 · Esc 닫기'}</div>
      <div className={styles['fh-view']} role="group" aria-label="보기 방식">
        <button type="button" aria-pressed={mode === 'drawer'} onClick={onDrawer}>서류철</button>
        <button type="button" aria-pressed={mode === 'folder'} onClick={onFolder}>폴더</button>
        {/* 개발 서버에만 있는 초안 서랍 (src/dev/drafts) */}
        {import.meta.env.DEV && <a href="/drafts">초안</a>}
      </div>
      <div className={styles['fh-find']}>
        <input
          ref={searchRef}
          type="search"
          className={styles['fh-search']}
          placeholder="글 찾기"
          aria-label="글 제목 검색"
          value={query}
          onInput={e => onSearch(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <p className={styles['fh-none']} role="status">{noHit && '맞는 글이 없어요'}</p>
      </div>
    </header>
  );
}
