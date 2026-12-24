import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { CATEGORIES } from '@/src/data/categories';
import { AI_AUTOMATION, PROJECTS } from '../about/content';
import { ResumePreview } from '../about/Resume';
import AppsFolder, { DECOR } from './AppsFolder';
import StickerBoard from './StickerBoard';
import { FOLDER_BOTTOM, FOLDER_TOP } from './folder-layout';
import { attachPull } from './pull';
import styles from './FileDrawer.module.css';

const pad = n => String(n).padStart(2, '0');

function formatDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

const PAPERS_PER_PAGE = 8;
const FOLD_STEP = 4;
const FOLDS = 3;
const STIFFNESS = 100;
const DAMPING = 16;
const SUBSTEP = 1 / 120;
const BREATHE = 7;
const NEW_DAYS = 14;

const pad3 = n => String(n).padStart(3, '0');
const periodOf = ps => {
  const months = ps.flatMap(file => file.side.match(/\d{4}\.\d{2}/g) ?? []).sort();
  return `${months[0]} — ${months[months.length - 1]}`;
};

// 검색어 전체가 제목에 있으면 단어 수만큼 더 쳐준다. 0 이면 맞지 않는 글
function scoreOf(title, query) {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const t = title.toLowerCase();
  const terms = q.split(/\s+/);
  const n = terms.filter(term => t.includes(term)).length;
  return n && n + (t.includes(q) ? terms.length : 0);
}

const A4_WIDTH_PX = 210 * 96 / 25.4;
const MORPH_MS = 480;
const PAGE_MS = 600;
const TITLE_LINE = 20;
// 폴더 보기에서 펼친 아이콘 사이 간격과, 맨 끝 아이콘의 반폭(기울기 포함)
const ICON_GAP = 86;
const ICON_HALF = 52;

// 닫힌 칸에 비치는 종이: 흰 종이, 몇 칸만 무늬 (필름 뒤에서 흐려지므로 선 1px 이상·간격 10px 이상)
const PEEK_PAPERS = {
  개발기록: 'linear-gradient(#f3dc8a 0 6px, #fff 6px)',
  공부노트: 'linear-gradient(90deg, transparent 30px, #f3bfc0 30px 31px, transparent 31px), repeating-linear-gradient(#fff 0 9px, #bcd3ea 9px 10px)',
  이력서: 'linear-gradient(#2a2b2b 0 6px, #fff 6px)',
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

// 서류철에 보일 때만 제목 속 이모지를 뺀다
const plain = title => title.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

const GRIP_POINTS = '42.0,2.0 45.6,2.1 49.2,2.4 52.8,2.9 56.4,3.4 60.0,3.9 63.6,4.3 67.2,4.5 70.8,4.5 74.4,4.3 78.0,3.9 81.6,3.4 85.2,2.9 88.8,2.4 92.4,2.1 96.0,2.0 99.6,2.1 103.2,2.4 106.8,2.9 110.4,3.4 114.0,3.9 117.6,4.3 121.2,4.5 124.8,4.5 128.4,4.3 132.0,3.9 135.6,3.4 139.2,2.9 142.8,2.4 146.4,2.1 150.0,2.0 153.6,2.1 157.2,2.4 160.8,2.9 164.4,3.4 168.0,3.9 171.6,4.3 175.2,4.5 178.8,4.5 182.4,4.3 186.0,3.9 189.6,3.4 193.2,2.9 196.8,2.4 200.4,2.1 204.0,2.0 207.6,2.1 211.2,2.4 214.8,2.9 218.4,3.4 222.0,3.9 225.6,4.3 229.2,4.5 232.8,4.5 236.4,4.3 240.0,3.9 243.6,3.4 247.2,2.9 250.8,2.4 254.4,2.1 258.0,2.0 258.0,2.0 263.5,2.4 268.9,3.4 274.1,5.1 279.0,7.5 283.6,10.5 287.7,14.0 291.3,18.0 294.4,22.5 296.8,27.3 298.6,32.4 299.6,37.6 300.0,43.0 299.6,48.4 298.6,53.6 296.8,58.7 294.4,63.5 291.3,68.0 287.7,72.0 283.6,75.5 279.0,78.5 274.1,80.9 268.9,82.6 263.5,83.6 258.0,84.0 258.0,84.0 254.4,84.3 250.8,85.3 247.2,86.8 243.6,88.4 240.0,90.0 236.4,91.2 232.8,91.9 229.2,91.9 225.6,91.2 222.0,90.0 218.4,88.4 214.8,86.8 211.2,85.3 207.6,84.3 204.0,84.0 200.4,84.3 196.8,85.3 193.2,86.8 189.6,88.4 186.0,90.0 182.4,91.2 178.8,91.9 175.2,91.9 171.6,91.2 168.0,90.0 164.4,88.4 160.8,86.8 157.2,85.3 153.6,84.3 150.0,84.0 146.4,84.3 142.8,85.3 139.2,86.8 135.6,88.4 132.0,90.0 128.4,91.2 124.8,91.9 121.2,91.9 117.6,91.2 114.0,90.0 110.4,88.4 106.8,86.8 103.2,85.3 99.6,84.3 96.0,84.0 92.4,84.3 88.8,85.3 85.2,86.8 81.6,88.4 78.0,90.0 74.4,91.2 70.8,91.9 67.2,91.9 63.6,91.2 60.0,90.0 56.4,88.4 52.8,86.8 49.2,85.3 45.6,84.3 42.0,84.0 42.0,84.0 36.5,83.6 31.1,82.6 25.9,80.9 21.0,78.5 16.4,75.5 12.3,72.0 8.7,68.0 5.6,63.5 3.2,58.7 1.4,53.6 0.4,48.4 0.0,43.0 0.4,37.6 1.4,32.4 3.2,27.3 5.6,22.5 8.7,18.0 12.3,14.0 16.4,10.5 21.0,7.5 25.9,5.1 31.1,3.4 36.5,2.4 42.0,2.0';

// JSX 로 적힌 이력서 문장에서 글자만 (관련 글 링크 같은 컴포넌트는 뺀다)
const textOf = node => {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(textOf).join('');
  return typeof node?.type === 'function' ? '' : textOf(node?.props?.children ?? '');
};

// 데모(설치형은 릴리스)가 있는 프로젝트를 서류철 맨 앞 'apps' 칸의 종이로. 글처럼 최신 개발순, 번호는 오래된 것부터.
const APPS = [...PROJECTS, ...AI_AUTOMATION].flatMap(project => {
  const demo = project.links.find(link => /^(Demo|Releases)/.test(link.label));
  if (!demo) return [];
  const parts = project.sub.split(' · ');
  return [{ project, demo, kind: parts[0], period: parts[parts.length - 1] }];
}).sort((a, b) => b.period.localeCompare(a.period)).map(({ project, demo, kind, period }, i, apps) => ({
  key: project.id,
  name: project.name,
  num: `APP.${String(apps.length - i).padStart(2, '0')}`,
  title: `${project.name} — ${kind}`,
  side: period.replace(/\s*\(.*\)$/, ''),
  icon: project.icon,
  preview: project.desc ?? textOf(project.items[0]),
  to: demo.href,
  external: !demo.href.startsWith(import.meta.env.SITE),
}));

const STICKERS = [...APPS, ...DECOR];

// 필름 서류철: 칸마다 반투명 필름 너머로 최근 글이 비치고, 탭을 누르면 그 칸이 펼쳐져 글 종이가 겹쳐 보인다.
// posts: 최신순 [{ title, permalink, date, category, preview }] — index.astro 가 글 모음에서 만들어 넘긴다. 홈의 유일한 섬(client:load).
export default function FileDrawer({ posts }) {
  // 빌드 때와 보는 때의 날짜가 달라 NEW 는 붙은 뒤에만 정한다 (서버 HTML 과 첫 화면을 같게)
  const [now, setNow] = useState(null);
  useEffect(() => setNow(Date.now()), []);
  const files = posts.map((post, i) => ({
    key: post.permalink,
    num: `No.${pad3(posts.length - i)}`,
    title: post.title,
    side: formatDate(post.date),
    category: post.category,
    preview: post.preview,
    to: post.permalink,
    fresh: now !== null && now - new Date(post.date).getTime() < NEW_DAYS * 864e5,
  }));
  const cats = [
    { c: 'apps', ps: APPS },
    ...CATEGORIES.map(({ name }) => ({ c: name, ps: files.filter(file => file.category === name) })),
    { c: '이력서', doc: true, ps: [] },
  ].filter(cat => cat.doc || cat.ps.length > 0);
  const N = cats.length;
  // apps 뒤와 이력서 앞에 안 눌리는 빈 칸을 하나씩 끼운다 (칸 번호 k 는 cats 기준 그대로)
  const slots = cats.map((cat, k) => ({ cat, k }));
  slots.splice(N - 1, 0, { blank: 'blank-end' });
  slots.splice(1, 0, { blank: 'blank-start' });
  const newest = files.find(file => file.category);
  const latest = Math.max(0, cats.findIndex(cat => cat.ps.includes(newest)));
  const appsK = cats.findIndex(cat => cat.c === 'apps');
  const years = posts.map(post => new Date(post.date).getFullYear());

  const [sel, setSel] = useState(-1);
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('drawer');
  const [tall, setTall] = useState(() => new Set());
  const morphRef = useRef(null);
  const pointerRef = useRef(false);
  const stageRef = useRef(null);
  const drawerRef = useRef(null);
  const docRef = useRef(null);
  const searchRef = useRef(null);
  const openRefs = useRef([]);
  const anim = useRef(null);
  if (!anim.current) {
    anim.current = { h: new Array(N).fill(0), vel: new Array(N).fill(0), sel: -1, breathe: 0, hovering: false, last: 0, raf: null, kick: () => {} };
  }
  const shownRef = useRef({ sel: -1, page: 0 });
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // 서버 HTML 은 서류철이라, 저장된 모드는 첫 화면을 그리기 전에 바꾼다 (stage 는 data-ready 전까지 숨김)
  useLayoutEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem('home-view'); } catch {}
    if (saved === 'folder') setMode('folder');
  }, []);

  // apps 폴더 자리와, 모드를 바꿀 때 서류철이 줄어들 곳(서류철 가운데 ↔ 폴더)을 잡는다
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const place = () => {
      const drawer = drawerRef.current;
      const folder = stage.querySelector(`.${styles.folder}`);
      const s = Math.min(1.2, stage.clientWidth / 520);
      const fy = FOLDER_TOP * s;
      const centerY = drawer.offsetTop + drawer.offsetHeight / 2;
      Object.assign(folder.style, { left: `${stage.clientWidth / 2}px`, top: `${fy}px` });
      folder.style.setProperty('--s', s);
      const icons = folder.querySelectorAll(`.${styles.fFiles} > li`).length;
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

  useEffect(() => attachPull(drawerRef.current), []);

  // 좁은 화면에서 제목이 두 줄이 된 종이를 잰다. 종이는 top 으로 쌓으므로 그만큼 아래 종이를 밀어야 한다
  useLayoutEffect(() => {
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const next = [...drawerRef.current.querySelectorAll(`.${styles['fh-title']}`)]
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

  // 종이 더미 높이가 바뀌는 동안 칸 높이도 따라가게 한다
  useEffect(() => {
    anim.current.paging = performance.now() + PAGE_MS;
    anim.current.kick();
  }, [tall]);

  useEffect(() => {
    let fromHash = -1;
    try { fromHash = cats.findIndex(cat => cat.c === decodeURIComponent(location.hash.slice(1))); } catch {}
    const first = setTimeout(() => openPocket(modeRef.current === 'folder' ? appsK : fromHash < 0 ? latest : fromHash), 150);
    return () => {
      clearTimeout(first);
      clearTimeout(morphRef.current);
    };
  }, []);

  // 칸 여닫기·쪽 넘기기는 용수철로 펼친 높이를 따라가고, 모두 닫힌 채 서류철에 포인터를 올리면 칸 사이가 벌어진다.
  // 높이는 매 프레임 계산해 style 에 바로 쓴다(React 상태로 두면 프레임마다 다시 그려야 해서).
  useEffect(() => {
    const a = anim.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = now => {
      const dt = a.last ? Math.min(0.064, (now - a.last) / 1000) : 1 / 60;
      a.last = now;
      let moving = false;
      openRefs.current.forEach((el, k) => {
        const clip = el.firstChild;
        const full = clip.firstChild.offsetHeight;
        const tgt = a.sel === k ? full : 0;
        if (reduce) a.h[k] = tgt;
        else if (a.sel === k && now < a.paging && a.vel[k] === 0) {
          a.h[k] = tgt;
          moving = true;
        }
        for (let t = 0; !reduce && t < dt; t += SUBSTEP) {
          const h = Math.min(SUBSTEP, dt - t);
          a.vel[k] += (STIFFNESS * (tgt - a.h[k]) - DAMPING * a.vel[k]) * h;
          a.h[k] += a.vel[k] * h;
        }
        if (Math.abs(tgt - a.h[k]) > 0.3 || Math.abs(a.vel[k]) > 5) moving = true;
        else { a.h[k] = tgt; a.vel[k] = 0; }
        const h = Math.max(0, a.h[k]);
        clip.style.height = `${h}px`;
        el.style.marginTop = `${-30 * Math.min(1, h / (full || 1))}px`;
        el.style.visibility = a.sel === k || h > 0.5 ? 'visible' : 'hidden';
      });
      const breatheTo = a.hovering && a.sel < 0 ? BREATHE : 0;
      if (Math.abs(breatheTo - a.breathe) > 0.1) { a.breathe += (breatheTo - a.breathe) * (reduce ? 1 : 1 - 0.75 ** (dt * 60)); moving = true; }
      else a.breathe = breatheTo;
      drawerRef.current.style.setProperty('--b', `${a.breathe}px`);
      a.raf = moving ? requestAnimationFrame(step) : null;
      if (!moving) a.last = 0;
    };
    a.kick = () => { if (!a.raf) a.raf = requestAnimationFrame(step); };
    a.kick();
    window.addEventListener('resize', a.kick);
    return () => {
      window.removeEventListener('resize', a.kick);
      if (a.raf) cancelAnimationFrame(a.raf);
      a.raf = null;
    };
  }, []);

  useEffect(() => {
    if (shownRef.current.sel === sel && shownRef.current.page !== page) anim.current.paging = performance.now() + PAGE_MS;
    anim.current.sel = sel;
    anim.current.kick();
  }, [sel, page]);

  useEffect(() => { shownRef.current = { sel, page }; });

  function openPocket(k, keepPage = false) {
    if (!keepPage) setPage(0);
    setSel(k);
    // 연 칸을 주소에 남겨, 글에서 뒤로 오면 그 칸이 다시 열린다. 최근 글 칸은 기본값이라 주소를 비운다
    const hash = k >= 0 && k !== latest ? `#${encodeURIComponent(cats[k].c)}` : '';
    history.replaceState(null, '', location.pathname + location.search + hash);
  }

  // 칸을 닫고 모양을 바꾼 뒤, 다 바뀌면 그 칸을 다시 연다
  function switchMode(next, k = sel) {
    if (next === mode) { if (k !== sel) openPocket(k); return; }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    clearTimeout(morphRef.current);
    try { localStorage.setItem('home-view', next); } catch {}
    setMode(next);
    setSel(-1);
    if (k >= 0) morphRef.current = setTimeout(() => openPocket(k, true), reduce ? 0 : MORPH_MS);
  }

  // 가장 맞는 글이 있는 칸·쪽을 연다. 점수가 같으면 앞 칸, 같은 칸이면 최신 글
  function bestMatch(value) {
    let best = null;
    cats.forEach((cat, k) => cat.ps.forEach((file, i) => {
      const score = scoreOf(file.title, value);
      if (score > (best ? best.score : 0)) best = { score, k, p: Math.floor(i / PAPERS_PER_PAGE), file };
    }));
    return best;
  }

  function search(value) {
    setQuery(value);
    const best = bestMatch(value);
    if (!best) return;
    if (mode === 'folder' && best.k !== appsK) { switchMode('drawer', best.k); return; }
    if (best.k !== sel) openPocket(best.k);
    if (best.k !== sel || best.p !== page) setPage(best.p);
  }

  // 화살표·Esc 는 페이지 어디서나 듣는다 (입력칸에서 글을 쓸 때만 빼고).
  // 마우스로 누른 탭에 초점이 남아 있으면 키를 누를 때 초점 테두리가 생기므로 초점을 놓고, Tab 키로 온 초점은 새 칸의 탭으로 옮긴다.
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
      else if (e.key === 'ArrowRight') next = Math.min(N - 1, sel + 1);
      else if (e.key === 'ArrowLeft') next = Math.max(0, sel - 1);
      else return;
      e.preventDefault();
      openPocket(next);
      const focused = document.activeElement;
      if (!stageRef.current.contains(focused)) return;
      if (pointerRef.current) focused.blur();
      else if (next >= 0) drawerRef.current.querySelectorAll(`.${styles['fh-tab']}`)[next].focus();
    };
    const onPointerDown = () => { pointerRef.current = true; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  });

  const hover = on => () => { anim.current.hovering = on; anim.current.kick(); };
  const isDoc = sel >= 0 && cats[sel].doc;
  const total = sel < 0 ? 0 : cats[sel].ps.length;
  // 가장 높은 점수의 글만 강조한다 (흔한 단어 하나만 맞은 글까지 칠하지 않게)
  const top = Math.max(0, ...cats.flatMap(cat => cat.ps.map(file => scoreOf(file.title, query))));
  const isHit = file => top > 0 && scoreOf(file.title, query) === top;
  const noHit = query.trim() !== '' && top === 0;
  const hitCount = cat => cat.ps.filter(isHit).length;

  function tilt(e) {
    const sheet = e.target.closest(`.${styles['fh-sheet']}`);
    if (!sheet) return;
    const r = sheet.getBoundingClientRect();
    sheet.style.setProperty('--tilt', ((e.clientX - r.left) / r.width) * 2 - 1);
  }

  function papersOf(cat, k) {
    if (cat.doc) {
      return (
        <>
          {/* 이력서 안에도 링크가 있어 a 로 감싸면 a 가 겹친다 (브라우저가 HTML 을 고쳐 hydration 이 깨진다). 링크는 종이 위에 덮는다 */}
          <div ref={docRef} data-pull className={clsx(styles['fh-sheet'], styles['fh-doc'])}>
            <div className={styles['fh-doc-scale']} aria-hidden="true" inert="">
              <ResumePreview />
            </div>
            <a href="/about" draggable="false" data-pull-link className={styles['fh-doc-link']} aria-label="이력서 전체 보기" />
            <span className={styles['fh-preview']} data-preview aria-hidden="true"><i /></span>
          </div>
          <div className={styles['fh-last']} />
        </>
      );
    }
    // 지난 쪽은 위로 FOLDS 줄까지 접히고, 다음 쪽은 맨 아래 뭉치(fh-last) 밑에 숨어 있다가 올라온다
    const n = cat.ps.length;
    const from = (sel === k ? page : 0) * PAPERS_PER_PAGE;
    const to = Math.min(from + PAPERS_PER_PAGE, n);
    const fold = Math.min(from, FOLDS) * FOLD_STEP;
    const prevFrom = (shownRef.current.sel === k ? shownRef.current.page : 0) * PAPERS_PER_PAGE;
    const back = from < prevFrom;
    const onPage = (i, start) => i >= start && i < start + PAPERS_PER_PAGE;
    // 두 줄 제목이 앞에 몇 장 있는지 (--x × 한 줄 높이만큼 더 내려간다)
    const tallIn = (a, b) => cat.ps.slice(a, b).filter(file => tall.has(file.key)).length;
    const placeOf = i => {
      if (i < from) return { '--f': Math.max(0, i - from + FOLDS) * FOLD_STEP, '--s': 0, '--x': 0 };
      if (i < to) return { '--f': fold, '--s': i - from, '--x': tallIn(from, i) };
      return { '--f': fold + 12, '--s': to - from, '--x': tallIn(from, to) };
    };
    return (
      <div className={styles['fh-pile']} style={{ '--f': fold, '--s': to - from, '--x': tallIn(from, to) }}>
        {from > 0 && (
          <button
            type="button"
            className={styles['fh-fold']}
            style={{ height: fold + 10 }}
            onClick={() => setPage(page - 1)}
            aria-label={`이전 쪽 (${from - PAPERS_PER_PAGE + 1}–${from})`}
          />
        )}
        {cat.ps.map((file, i) => {
          const away = i < from || i >= to;
          return (
            <a
              key={file.key}
              href={file.to}
              draggable="false"
              data-pull
              data-paper
              className={clsx(
                styles['fh-sheet'], styles['fh-px'], isHit(file) && styles['is-hit'], tall.has(file.key) && styles['is-tall'],
                i < from && styles['is-folded'], i >= to && styles['is-after'],
                back && onPage(i, prevFrom) && styles['is-leaving'],
                !onPage(i, from) && !onPage(i, prevFrom) && styles['is-jump'],
              )}
              style={{ ...placeOf(i), '--d': `${back ? (PAPERS_PER_PAGE - 1 - (i % PAPERS_PER_PAGE)) * 6 : (i % PAPERS_PER_PAGE) * 18}ms` }}
              inert={away ? '' : undefined}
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
            <button type="button" className={styles['fh-nx']} onClick={() => setPage(page + 1)}>
              <u>PAGE</u>
              {`다음 ${Math.min(PAPERS_PER_PAGE, n - to)}편 →`}
              <s>{from + 1}–{to} / {n}</s>
            </button>
          ) : (
            <span className={styles['fh-nx']}>
              <u>PAGE</u>
              <s>{from + 1}–{to} / {n}</s>
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <main className={styles.fh}>
      <header className={styles['fh-bar']}>
        <p className={styles['fh-brand']}><b>HIRI.LOG</b> · 개발자</p>
        <div className={styles['fh-keys']}>{mode === 'folder' ? '/ 찾기 · Esc 닫기' : '종이 끌어 올려 미리보기 · ←→ 칸 · ↑↓ 쪽 · / 찾기 · Esc 닫기'}</div>
        <div className={styles['fh-view']} role="group" aria-label="보기 방식">
          <button type="button" aria-pressed={mode === 'drawer'} onClick={() => switchMode('drawer')}>서류철</button>
          <button type="button" aria-pressed={mode === 'folder'} onClick={() => switchMode('folder', appsK)}>폴더</button>
        </div>
        <div className={styles['fh-find']}>
          <input
            ref={searchRef}
            type="search"
            className={styles['fh-search']}
            placeholder="글 찾기"
            aria-label="글 제목 검색"
            value={query}
            onChange={e => search(e.target.value)}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Escape') {
                e.preventDefault();
                if (query) search('');
                else {
                  e.currentTarget.blur();
                  openPocket(-1);
                }
                return;
              }
              if (e.key !== 'Enter') return;
              const best = bestMatch(query);
              if (!best) return;
              if (best.file.external) window.open(best.file.to, '_blank', 'noopener');
              else location.href = best.file.to;
            }}
          />
          <p className={styles['fh-none']} role="status">{noHit && '맞는 글이 없어요'}</p>
        </div>
      </header>
      <div ref={stageRef} className={styles.stage} data-mode={mode}>
        <div
          ref={drawerRef}
          className={clsx(styles['fh-folder'], styles.drawerLayer)}
          inert={mode === 'drawer' ? undefined : ''}
          onMouseEnter={hover(true)}
          onMouseLeave={hover(false)}
        >
          <div className={styles['fh-stack']} style={{ '--last': slots.length - 1 }}>
            <div className={styles['fh-back']} aria-hidden="true" />
            {slots.map(({ cat, k, blank }, i) => {
              if (blank) {
                return (
                  <section key={blank} className={styles['fh-pocket']} style={{ '--i': i, '--p': '#fff' }} aria-hidden="true">
                    {POCKET_FACE}
                    <span className={clsx(styles['fh-tab'], styles['is-blank'])}><span><b /></span></span>
                  </section>
                );
              }
              return (
                <section
                  key={cat.c}
                  className={clsx(styles['fh-pocket'], sel === k && styles['is-open'])}
                  style={{ '--i': i, '--p': PEEK_PAPERS[cat.c] ?? '#fff' }}
                >
                  {POCKET_FACE}
                  <button
                    type="button"
                    className={clsx(styles['fh-tab'], query && !cat.doc && hitCount(cat) === 0 && styles['is-miss'])}
                    aria-expanded={sel === k}
                    aria-controls={`fh-p${k}`}
                    onClick={() => openPocket(sel === k ? -1 : k)}
                  >
                    <span><b>{cat.c}<em>{cat.doc ? 'A4' : pad(query ? hitCount(cat) : cat.ps.length)}</em></b></span>
                  </button>
                  <div ref={el => { openRefs.current[k] = el; }} className={styles['fh-open']} data-pull-pocket data-pull-open={sel === k ? '' : undefined} id={`fh-p${k}`}>
                    <div className={styles['fh-clip']}>
                      <div className={styles['fh-papers']} onPointerMove={tilt}>
                        {papersOf(cat, k)}
                      </div>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
          <div className={styles['fh-cover']}>
            <div className={clsx(styles['fh-cover-paper'], styles['fh-px'])} aria-hidden="true">
              <span>{newest?.num.replace('No.', '')}</span>
            </div>
            <div className={styles['fh-cover-edge']} aria-hidden="true" onClick={() => openPocket(-1)} />
            <div className={styles['fh-cover-face']} onClick={() => openPocket(-1)}>
              <h1 className={styles['fh-logo']}>HIRI.LOG</h1>
              <p className={styles['fh-meta']} role="status">
                {sel < 0 ? (
                  <><b>개발자</b><br />{files.length} files, {Math.min(...years)} — {Math.max(...years)}</>
                ) : isDoc ? (
                  <><b>{cats[sel].c}</b> / A4<br />개발자</>
                ) : (
                  <><b>{cats[sel].c}</b> / {pad3(total)}{mode === 'drawer' && ` · ${page + 1}쪽`}<br />{periodOf(cats[sel].ps)}</>
                )}
              </p>
            </div>
            <button type="button" className={styles['fh-toggle']} aria-label="서류철 닫기" disabled={sel < 0} onClick={() => openPocket(-1)} />
            {newest && (
              <a className={styles['fh-grip']} href={newest.to} draggable="false" data-pull aria-label={`최근 글: ${plain(newest.title)}`}>
                <span className={clsx(styles['fh-grip-paper'], styles['fh-px'])}>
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
                  <polygon points={GRIP_POINTS} fill="none" stroke="#000" strokeOpacity=".34" strokeWidth="7" transform="translate(0 2)" filter="url(#fh-gs)" />
                </svg>
              </a>
            )}
          </div>
          <StickerBoard icons={STICKERS} />
        </div>
        <div
          className={styles.folderLayer}
          inert={mode === 'folder' ? undefined : ''}
          onClick={e => { if (e.target === e.currentTarget) openPocket(-1); }}
        >
          <AppsFolder
            cat={cats[appsK]}
            open={sel === appsK}
            query={query}
            isHit={isHit}
            onToggle={() => openPocket(sel === appsK ? -1 : appsK)}
            onShowAll={() => switchMode('drawer', appsK)}
          />
        </div>
      </div>
    </main>
  );
}
