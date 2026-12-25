import { useLayoutEffect, useState } from 'preact/hooks';
import { FOLDER_BOTTOM, FOLDER_TOP } from './folder-layout';

const A4_WIDTH_PX = 210 * 96 / 25.4;
const TITLE_LINE = 20;
// 폴더 보기에서 펼친 아이콘 사이 간격과, 맨 끝 아이콘의 반폭(기울기 포함)
const ICON_GAP = 86;
const ICON_HALF = 52;

// apps 폴더 자리와, 모드를 바꿀 때 서류철이 줄어들 곳(서류철 가운데 ↔ 폴더)을 잡는다
export function useStageLayout({ mode, stageRef, drawerRef, docRef }) {
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const place = () => {
      const drawer = drawerRef.current;
      const folder = stage.querySelector('[data-folder]');
      const s = Math.min(1.2, stage.clientWidth / 520);
      const fy = FOLDER_TOP * s;
      const centerY = drawer.offsetTop + drawer.offsetHeight / 2;
      Object.assign(folder.style, { left: `${stage.clientWidth / 2}px`, top: `${fy}px` });
      folder.style.setProperty('--s', s);
      const icons = folder.querySelectorAll('li').length;
      const gap = (stage.clientWidth / 2 / s - ICON_HALF) / ((icons - 1) / 2);
      folder.style.setProperty('--gap', `${Math.min(ICON_GAP, gap)}px`);
      folder.style.setProperty('--by', `${centerY - fy}px`);
      stage.style.setProperty('--fy', `${fy - centerY}px`);
      stage.style.setProperty('--oy', `${drawer.offsetHeight / 2}px`);
      stage.style.height = mode === 'folder' ? `${(FOLDER_TOP + FOLDER_BOTTOM) * s}px` : '';
      if (docRef.current) docRef.current.style.setProperty('--scale', docRef.current.clientWidth / A4_WIDTH_PX);
      stage.dataset.ready = '';
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [mode]);
}

// 좁은 화면에서 제목이 두 줄이 된 종이들의 key. 종이는 top 으로 쌓으므로 그만큼 아래 종이를 밀어야 한다
export function useTallTitles(drawerRef) {
  const [tall, setTall] = useState(() => new Set());
  useLayoutEffect(() => {
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const next = [...drawerRef.current.querySelectorAll('[data-paper-title]')]
        .filter(el => el.offsetHeight > TITLE_LINE * 1.5)
        .map(el => el.dataset.key);
      setTall(prev => (prev.size === next.length && next.every(key => prev.has(key)) ? prev : new Set(next)));
    };
    measure();
    document.fonts.ready.then(measure);
    document.fonts.addEventListener('loadingdone', measure);
    window.addEventListener('resize', measure);
    return () => {
      alive = false;
      document.fonts.removeEventListener('loadingdone', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);
  return tall;
}
