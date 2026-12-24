import { useEffect, useRef } from 'preact/hooks';
import { PAPERS_PER_PAGE } from './cabinet';

// 화살표·Esc 는 페이지 어디서나 듣는다 (입력칸에서 글을 쓸 때만 빼고).
// 마우스로 누른 탭에 초점이 남아 있으면 키를 누를 때 초점 테두리가 생기므로 초점을 놓고, Tab 키로 온 초점은 새 칸의 탭으로 옮긴다.
export function useShortcuts({ mode, sel, page, cats, stageRef, searchRef, setPage, openPocket }) {
  const pointerRef = useRef(false);
  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === 'Tab') { pointerRef.current = false; return; }
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === '/') {
        e.preventDefault();
        searchRef.current.focus();
        return;
      }
      // ↑↓ 는 넘길 쪽이 있을 때만 쪽을 넘기고, 아니면 화면 스크롤로 둔다
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && mode === 'drawer' && sel >= 0 && !cats[sel].doc) {
        const to = page + (e.key === 'ArrowDown' ? 1 : -1);
        if (to < 0 || to * PAPERS_PER_PAGE >= cats[sel].ps.length) return;
        e.preventDefault();
        setPage(to);
        return;
      }
      let next;
      if (e.key === 'Escape') next = -1;
      else if (mode === 'folder') return;
      else if (e.key === 'ArrowRight') next = Math.min(cats.length - 1, sel + 1);
      else if (e.key === 'ArrowLeft') next = Math.max(0, sel - 1);
      else return;
      e.preventDefault();
      openPocket(next);
      const focused = document.activeElement;
      if (!stageRef.current.contains(focused)) return;
      if (pointerRef.current) focused.blur();
      else if (next >= 0) stageRef.current.querySelectorAll('button[aria-controls]')[next].focus();
    };
    const onPointerDown = () => { pointerRef.current = true; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  });
}
