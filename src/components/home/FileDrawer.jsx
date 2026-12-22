import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { CATEGORIES } from '@/src/data/categories';
import { AI_AUTOMATION, PROJECTS } from '../about/content';
import { ResumePreview } from '../about/Resume';
import AppsFolder from './AppsFolder';
import styles from './FileDrawer.module.css';

const pad = n => String(n).padStart(2, '0');

function formatDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

const TAB = 22;
const TAB_W = 118;
const COVER_H = 230;
const PAPER_STEP = 34;
const BASE_TOP = 34;
const PAPERS_PER_PAGE = 8;
const POCKET_GAP = 20;
const NEW_DAYS = 14;

const pad3 = n => String(n).padStart(3, '0');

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
const DOC_OPEN = 162;
const STIFFNESS = 100;
const DAMPING = 16;
const SUBSTEP = 1 / 120;
const FOLD_STEP = 4;
const FOLDS = 3;

const MORPH_MS = 480;
const FOLDER_TOP = 230;
const FOLDER_BOTTOM = 160;

const foldHeight = p => Math.min(p * PAPERS_PER_PAGE, FOLDS) * FOLD_STEP;

function openGap(cat, p) {
  if (cat.doc) return DOC_OPEN;
  const n = cat.ps.length;
  if (n <= PAPERS_PER_PAGE) return 46 + n * PAPER_STEP;
  const left = Math.min(PAPERS_PER_PAGE, n - p * PAPERS_PER_PAGE);
  const last = (p + 1) * PAPERS_PER_PAGE >= n;
  return 46 + foldHeight(p) + (left + (last ? 0 : 1)) * PAPER_STEP;
}

// 데모(설치형은 릴리스)가 있는 프로젝트를 서류철 맨 앞 'apps' 칸의 종이로. 글처럼 최신 개발순, 번호는 오래된 것부터.
const APPS = [...PROJECTS, ...AI_AUTOMATION].flatMap(project => {
  const demo = project.links.find(link => /^(Demo|Releases)/.test(link.label));
  if (!demo) return [];
  const parts = project.sub.split(' · ');
  return [{ project, demo, kind: parts[0], period: parts[parts.length - 1] }];
}).sort((a, b) => b.period.localeCompare(a.period)).map(({ project, demo, kind, period }, i, apps) => ({
  key: project.id,
  num: `APP.${String(apps.length - i).padStart(2, '0')}`,
  title: `${project.name} — ${kind}`,
  side: period.replace(/\s*\(.*\)$/, ''),
  icon: project.icon,
  to: demo.href,
  external: true,
}));

// 서류철: 칸 탭을 누르면 앞쪽 칸과 앞표지가 부드럽게 밀려나며 그 칸의 글이 올라온다.
// 위치는 매 프레임 계산해 style 에 바로 쓴다(React 상태로 두면 프레임마다 다시 그려야 해서).
// posts: 최신순 [{ title, permalink, date, category }] — index.astro 가 글 모음에서 만들어 넘긴다. 홈의 유일한 섬(client:load).
export default function FileDrawer({ posts }) {
  const files = posts.map((post, i) => ({
    key: post.permalink,
    num: `No.${pad3(posts.length - i)}`,
    title: post.title,
    side: formatDate(post.date),
    category: post.category,
    to: post.permalink,
    fresh: Date.now() - new Date(post.date).getTime() < NEW_DAYS * 864e5,
  }));
  const cats = [
    { c: 'apps', ps: APPS },
    ...CATEGORIES.map(({ name }) => ({ c: name, ps: files.filter(file => file.category === name) })),
    { c: '이력서', doc: true, ps: [] },
  ].filter(cat => cat.doc || cat.ps.length > 0);
  const N = cats.length;
  const newest = files.find(file => file.category);
  const latest = Math.max(0, cats.findIndex(cat => cat.ps.includes(newest)));
  const appsK = cats.findIndex(cat => cat.c === 'apps');
  const years = posts.map(post => new Date(post.date).getFullYear());

  const [sel, setSel] = useState(-1);
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('drawer');
  const morphRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const coverRef = useRef(null);
  const pocketRefs = useRef([]);
  const anim = useRef(null);
  const shownRef = useRef({ sel: -1, page: 0 });
  if (!anim.current) {
    anim.current = {
      off: new Array(N + 1).fill(0), vel: new Array(N + 1).fill(0), tgt: new Array(N + 1).fill(0),
      breathe: 0, hovering: false, sel: -1, mode: 'drawer', reduce: false, last: 0, raf: null, place: () => {}, kick: () => {},
    };
  }

  // 서버 HTML 은 서류철이라, 저장된 모드는 첫 화면을 그리기 전에 바꾼다 (stage 는 data-ready 전까지 숨김)
  useLayoutEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem('home-view'); } catch {}
    if (saved === 'folder') setMode('folder');
  }, []);

  useLayoutEffect(() => {
    anim.current.mode = mode;
    anim.current.place();
  }, [mode]);

  useEffect(() => {
    const a = anim.current;
    const stage = stageRef.current;
    a.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    a.place = () => {
      const gap = POCKET_GAP + a.breathe;
      const W = Math.min(540, stage.clientWidth - 70);
      const L = Math.round((stage.clientWidth - W) / 2);
      const y = [];
      let top = BASE_TOP;
      for (let k = 0; k < N; k++) { y.push(top + a.off[k]); top += gap; }
      y.push(top + 18 + a.off[N]);
      const coverTop = y[N];
      const coverBot = coverTop + COVER_H;
      pocketRefs.current.forEach((el, k) => {
        if (!el) return;
        Object.assign(el.style, { left: `${L}px`, width: `${W}px`, top: `${y[k]}px`, height: `${coverBot - 8 - y[k]}px` });
        el.style.setProperty('--scale', (W - 28) / A4_WIDTH_PX);
        el.lastChild.style.left = `${14 + k * ((W - 28 - TAB_W) / Math.max(1, N - 1))}px`;
      });
      Object.assign(coverRef.current.style, { left: `${L - 6}px`, width: `${W + 12}px`, top: `${coverTop}px`, height: `${COVER_H}px` });
      const side = (x, dir) => {
        const pts = [[x, y[0] + TAB + 6]];
        for (let k = 0; k < N; k++) {
          const from = y[k] + TAB + 6;
          const to = k + 1 < N ? y[k + 1] + TAB + 6 : coverTop + 10;
          pts.push([x + dir * 13, (from + to) / 2], [x, to]);
        }
        pts.push([x, coverBot - 10]);
        return pts.map(p => p.join(',')).join(' ');
      };
      // CSS 테두리처럼 화면 배율과 상관없이 실제 픽셀 한 줄(배율 2 이상이면 두 줄)에 맞춘다
      const dpr = window.devicePixelRatio || 1;
      const px = Math.max(1, Math.floor(dpr));
      const leftX = (Math.round(L * dpr) + px / 2) / dpr;
      const rightX = (Math.round((L + W) * dpr) - px / 2) / dpr;
      const stroke = `fill="#fff" stroke="#141414" stroke-width="${px / dpr}" stroke-linejoin="round"`;
      svgRef.current.innerHTML =
        `<polyline points="${side(leftX, -1)}" ${stroke}/>` +
        `<polyline points="${side(rightX, 1)}" ${stroke}/>`;
      // apps 폴더. 모드를 바꿀 때 서류철은 폴더 자리로 줄어들고, 폴더는 서류철 가운데에서 나온다
      const sw = stage.clientWidth;
      const s = Math.min(1.2, sw / 520);
      const centerY = (BASE_TOP + coverBot) / 2;
      const fx = sw / 2;
      const fy = FOLDER_TOP * s;
      const folder = stage.querySelector(`.${styles.folder}`);
      Object.assign(folder.style, { left: `${fx}px`, top: `${fy}px` });
      folder.style.setProperty('--s', s);
      folder.style.setProperty('--by', `${centerY - fy}px`);
      stage.style.setProperty('--fy', `${fy - centerY}px`);
      stage.style.setProperty('--oy', `${centerY}px`);
      stage.style.height = a.mode === 'folder'
        ? `${(FOLDER_TOP + FOLDER_BOTTOM) * s}px`
        : `${Math.max(470, coverBot + 8)}px`;
      stage.dataset.ready = '';
    };

    const step = now => {
      const dt = a.last ? Math.min(0.064, (now - a.last) / 1000) : 1 / 60;
      a.last = now;
      const ease = rate => (a.reduce ? 1 : 1 - (1 - rate) ** (dt * 60));
      let moving = false;
      for (let i = 0; i <= N; i++) {
        if (!a.reduce) {
          for (let t = 0; t < dt; t += SUBSTEP) {
            const h = Math.min(SUBSTEP, dt - t);
            a.vel[i] += (STIFFNESS * (a.tgt[i] - a.off[i]) - DAMPING * a.vel[i]) * h;
            a.off[i] += a.vel[i] * h;
          }
        }
        if (Math.abs(a.tgt[i] - a.off[i]) > 0.3 || Math.abs(a.vel[i]) > 5) moving = true;
        else { a.off[i] = a.tgt[i]; a.vel[i] = 0; }
      }
      const breatheTo = a.hovering && a.sel < 0 ? 7 : 0;
      if (Math.abs(breatheTo - a.breathe) > 0.1) { a.breathe += (breatheTo - a.breathe) * ease(0.25); moving = true; }
      else a.breathe = breatheTo;
      a.place();
      a.raf = moving ? requestAnimationFrame(step) : null;
      if (!moving) a.last = 0;
    };
    a.kick = () => { if (!a.raf) a.raf = requestAnimationFrame(step); };

    a.place();
    const onResize = () => a.place();
    window.addEventListener('resize', onResize);
    let fromHash = -1;
    try { fromHash = cats.findIndex(cat => cat.c === decodeURIComponent(location.hash.slice(1))); } catch {}
    const first = setTimeout(() => openPocket(a.mode === 'folder' ? appsK : fromHash < 0 ? latest : fromHash), 700);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(first);
      clearTimeout(morphRef.current);
      if (a.raf) cancelAnimationFrame(a.raf);
      a.raf = null;
    };
  }, []);

  useEffect(() => {
    const a = anim.current;
    a.sel = sel;
    const dy = sel < 0 ? 0 : openGap(cats[sel], page);
    for (let i = 0; i <= N; i++) a.tgt[i] = sel >= 0 && i > sel ? dy : 0;
    a.kick();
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
    const a = anim.current;
    clearTimeout(morphRef.current);
    try { localStorage.setItem('home-view', next); } catch {}
    setMode(next);
    setSel(-1);
    if (k >= 0) morphRef.current = setTimeout(() => openPocket(k, true), a.reduce ? 0 : MORPH_MS);
  }

  // 가장 맞는 글이 있는 칸·쪽을 연다. 점수가 같으면 앞 칸, 같은 칸이면 최신 글
  function search(value) {
    setQuery(value);
    let best = null;
    cats.forEach((cat, k) => cat.ps.forEach((file, i) => {
      const score = scoreOf(file.title, value);
      if (score > (best ? best.score : 0)) best = { score, k, p: Math.floor(i / PAPERS_PER_PAGE) };
    }));
    if (!best) return;
    if (mode === 'folder' && best.k !== appsK) { switchMode('drawer', best.k); return; }
    if (best.k !== sel) openPocket(best.k);
    if (best.k !== sel || best.p !== page) setPage(best.p);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') openPocket(-1);
    if (mode === 'folder') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); openPocket(Math.min(N - 1, sel + 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); openPocket(Math.max(0, sel - 1)); }
  }

  const hover = on => () => { anim.current.hovering = on; if (anim.current.sel < 0) anim.current.kick(); };
  const isDoc = sel >= 0 && cats[sel].doc;
  const total = sel < 0 ? 0 : cats[sel].ps.length;
  const paged = total > PAPERS_PER_PAGE;
  // 가장 높은 점수의 글만 강조한다 (흔한 단어 하나만 맞은 글까지 칠하지 않게)
  const top = Math.max(0, ...cats.flatMap(cat => cat.ps.map(file => scoreOf(file.title, query))));
  const isHit = file => top > 0 && scoreOf(file.title, query) === top;
  const hitCount = cat => cat.ps.filter(isHit).length;
  const hits = cats.reduce((sum, cat) => sum + hitCount(cat), 0);

  function turnPage() {
    setPage(page + 1);
  }

  function tilt(e) {
    const paper = e.target.closest(`.${styles.paper}`);
    if (!paper) return;
    const r = paper.getBoundingClientRect();
    paper.style.setProperty('--tilt', ((e.clientX - r.left) / r.width) * 2 - 1);
  }

  function papersOf(cat, k) {
    if (cat.doc) {
      return (
        <div className={clsx(styles.paper, styles.docPaper)} style={{ top: TAB + 14 }}>
          <div className={styles.docScale} aria-hidden="true" inert="">
            <ResumePreview />
          </div>
          <a href="/about" className={styles.docLink} aria-label="이력서 전체 보기" />
        </div>
      );
    }
    const n = cat.ps.length;
    const p = sel === k ? page : 0;
    const from = p * PAPERS_PER_PAGE;
    const foldH = foldHeight(p);
    const prevFrom = (shownRef.current.sel === k ? shownRef.current.page : 0) * PAPERS_PER_PAGE;
    const back = from < prevFrom;
    const onPage = (i, start) => i >= start && i < start + PAPERS_PER_PAGE;
    const pageTop = TAB + 14 + foldH + PAPERS_PER_PAGE * PAPER_STEP;
    const last = from + PAPERS_PER_PAGE >= n;
    const topOf = i => {
      if (i < from) return TAB + 14 + Math.max(0, i - from + FOLDS) * FOLD_STEP;
      if (i < from + PAPERS_PER_PAGE) return TAB + 14 + foldH + (i - from) * PAPER_STEP;
      return pageTop + 12;
    };
    return (
      <>
        {from > 0 && (
          <button
            type="button"
            className={styles.foldBtn}
            style={{ top: TAB + 4, height: foldH + 10 }}
            onClick={() => setPage(p - 1)}
            aria-label={`이전 쪽 (${from - PAPERS_PER_PAGE + 1}–${from})`}
          />
        )}
        {cat.ps.map((file, i) => {
          const away = i < from || i >= from + PAPERS_PER_PAGE;
          const props = {
            className: clsx(styles.paper, isHit(file) && styles.hit, i < from && styles.folded, i >= from + PAPERS_PER_PAGE && styles.after, back && onPage(i, prevFrom) && styles.leaving, !onPage(i, from) && !onPage(i, prevFrom) && styles.jump),
            style: { top: topOf(i), '--d': `${back ? (PAPERS_PER_PAGE - 1 - (i % PAPERS_PER_PAGE)) * 6 : (i % PAPERS_PER_PAGE) * 18}ms` },
            inert: away ? '' : undefined,
            'aria-hidden': away || undefined,
            children: (
              <>
                <span className={clsx(styles.paperNum, styles.mono)}>{file.num}</span>
                <span className={styles.paperTitle}>{file.title}</span>
                {file.fresh && <span className={clsx(styles.fresh, styles.mono)}>NEW</span>}
                <span className={clsx(styles.paperDate, styles.mono)}>{file.side}</span>
              </>
            ),
          };
          return file.external
            ? <a key={file.key} href={file.to} target="_blank" rel="noopener noreferrer" {...props} />
            : <a key={file.key} href={file.to} {...props} />;
        })}
        {n > PAPERS_PER_PAGE && (
          <button
            type="button"
            className={clsx(styles.paper, styles.bundle, last && styles.spent)}
            style={{ top: pageTop }}
            inert={last ? '' : undefined}
            aria-hidden={last || undefined}
            onClick={turnPage}
          >
            <span className={clsx(styles.paperNum, styles.mono)}>PAGE</span>
            <span className={styles.paperTitle}>{`다음 ${Math.max(0, Math.min(PAPERS_PER_PAGE, n - from - PAPERS_PER_PAGE))}편 →`}</span>
            <span className={clsx(styles.paperDate, styles.mono)}>{from + 1}–{Math.min(from + PAPERS_PER_PAGE, n)} / {n}</span>
          </button>
        )}
      </>
    );
  }

  return (
    <section className={styles.mock} aria-label="글 서류철">
      <div className={styles.top}>
        <span className={styles.mono}>{mode === 'folder' ? 'FOLDERS' : 'FILES'}{sel < 0 ? ' / —' : isDoc ? ` / ${cats[sel].c} / A4` : ` / ${cats[sel].c} / ${pad3(total)}${paged && mode === 'drawer' ? ` · ${page + 1}쪽` : ''}`}</span>
        <span className={clsx(styles.hint, styles.mono)}>{mode === 'folder' ? 'Esc 닫기' : '←→ 칸 이동 · Esc 닫기'}</span>
        <span className={clsx(styles.modes, styles.mono)}>
          <button type="button" aria-pressed={mode === 'drawer'} onClick={() => switchMode('drawer')}>서류철</button>
          <button type="button" aria-pressed={mode === 'folder'} onClick={() => switchMode('folder', appsK)}>폴더</button>
        </span>
        <input
          type="search"
          className={clsx(styles.search, styles.mono)}
          placeholder="글 찾기"
          aria-label="글 제목 검색"
          value={query}
          onChange={e => search(e.target.value)}
        />
      </div>
      <div
        ref={stageRef}
        className={styles.stage}
        data-mode={mode}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onMouseEnter={hover(true)}
        onMouseLeave={hover(false)}
      >
        <div className={styles.drawerLayer} inert={mode === 'drawer' ? undefined : ''}>
          <svg ref={svgRef} className={styles.gusset} aria-hidden="true" />
          {cats.map((cat, k) => (
            <div
              key={cat.c}
              ref={el => { pocketRefs.current[k] = el; }}
              className={clsx(styles.pocket, sel === k && styles.sel)}
              style={{ zIndex: 10 + k * 100 }}
            >
              <div className={styles.body} />
              <div className={styles.papers} inert={sel === k ? undefined : ''} onPointerMove={tilt}>
                {papersOf(cat, k)}
              </div>
              <button type="button" className={clsx(styles.tab, query && !cat.doc && hitCount(cat) === 0 && styles.miss)} onClick={() => (cat.c === 'apps' ? switchMode('folder', k) : openPocket(sel === k ? -1 : k))} aria-expanded={sel === k}>
                <span>{cat.c}</span>
                <span className={clsx(styles.count, styles.mono)}>{cat.doc ? 'A4' : String(query ? hitCount(cat) : cat.ps.length).padStart(2, '0')}</span>
              </button>
            </div>
          ))}
          <div ref={coverRef} className={styles.cover} onClick={() => openPocket(-1)}>
            <div className={styles.flap} />
            <span className={styles.btn} />
            <span className={styles.str} />
            <span className={styles.btn2} />
            <h1 className={clsx(styles.lbl, styles.mono)}>HIRI.LOG</h1>
            <div className={clsx(styles.idx, styles.mono)}>
              <span className={styles.role}>프론트엔드 개발자</span><br />
              {files.length} files<br />{Math.min(...years)} — {Math.max(...years)}
            </div>
          </div>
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
      <div className={styles.detail} aria-live="polite">
          <div className={styles.empty}>
            {query.trim()
              ? hits ? `'${query.trim()}' · ${hits}편` : `'${query.trim()}' — 맞는 글이 없어요.`
              : sel < 0
                ? mode === 'folder'
                  ? 'apps 폴더를 누르면 덮개가 넘어가면서 앱이 펼쳐져요.'
                  : '칸의 탭을 누르면 서류철이 벌어지면서 그 칸의 파일이 올라와요.'
                : isDoc
                  ? '이력서 칸 · 종이를 누르면 전체 이력서로 이동해요.'
                  : cats[sel].c === 'apps'
                    ? 'apps 칸 · 종이를 누르면 사이트가 열려요.'
                    : `${cats[sel].c} · ${cats[sel].ps.at(-1).side.slice(0, 7)} — ${cats[sel].ps[0].side.slice(0, 7)}`}
          </div>
      </div>
    </section>
  );
}
