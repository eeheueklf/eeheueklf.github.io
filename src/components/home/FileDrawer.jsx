import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { CATEGORIES } from '@/src/data/categories';
import { AI_AUTOMATION, PROJECTS } from '../about/content';
import { ResumePreview } from '../about/Resume';
import { useLayoutEditor } from './LayoutEditor';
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
  to: demo.href,
  external: true,
}));

// 서류철: 칸 탭을 누르면 앞쪽 칸과 앞표지가 부드럽게 밀려나며 그 칸의 글이 올라온다.
// 위치는 매 프레임 계산해 style 에 바로 쓴다(React 상태로 두면 프레임마다 다시 그려야 해서).
// posts: 최신순 [{ title, permalink, date, category }] — index.astro 가 글 모음에서 만들어 넘긴다. 홈의 유일한 섬(client:load).
// layout: 편집 모드로 옮긴 요소의 위치 (src/data/home-layout.json)
export default function FileDrawer({ posts, layout }) {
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
  const years = posts.map(post => new Date(post.date).getFullYear());

  const [sel, setSel] = useState(-1);
  const [entered, setEntered] = useState(0);
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState('');
  const editor = useLayoutEditor(layout);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const coverRef = useRef(null);
  const pocketRefs = useRef([]);
  const paperRefs = useRef([]);
  const anim = useRef(null);
  if (!anim.current) {
    anim.current = {
      off: new Array(N + 1).fill(0), tgt: new Array(N + 1).fill(0),
      breathe: 0, hovering: false, sel: -1, raf: null, place: () => {}, kick: () => {},
    };
  }

  useEffect(() => {
    const a = anim.current;
    const stage = stageRef.current;
    const gap = POCKET_GAP + a.breathe;

    a.place = () => {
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
        el.firstChild.nextSibling.style.left = `${14 + k * ((W - 28 - TAB_W) / Math.max(1, N - 1))}px`;
      });
      Object.assign(coverRef.current.style, { left: `${L - 6}px`, width: `${W + 12}px`, top: `${coverTop}px`, height: `${COVER_H}px` });
      paperRefs.current.forEach((el, j) => {
        if (!el || a.sel < 0) return;
        Object.assign(el.style, { left: `${L + 14}px`, width: `${W - 28}px`, top: `${y[a.sel] + TAB + 14 + j * PAPER_STEP}px` });
        el.style.setProperty('--scale', (W - 28) / A4_WIDTH_PX);
      });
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
      stage.style.height = `${Math.max(470, coverBot + 8)}px`;
      stage.dataset.ready = '';
    };

    const step = () => {
      let moving = false;
      for (let i = 0; i <= N; i++) {
        a.off[i] += (a.tgt[i] - a.off[i]) * 0.2;
        if (Math.abs(a.tgt[i] - a.off[i]) > 0.3) moving = true;
        else a.off[i] = a.tgt[i];
      }
      const breatheTo = a.hovering && a.sel < 0 ? 7 : 0;
      if (Math.abs(breatheTo - a.breathe) > 0.1) { a.breathe += (breatheTo - a.breathe) * 0.25; moving = true; }
      else a.breathe = breatheTo;
      a.place();
      a.raf = moving ? requestAnimationFrame(step) : null;
    };
    a.kick = () => { if (!a.raf) a.raf = requestAnimationFrame(step); };

    a.place();
    const onResize = () => a.place();
    window.addEventListener('resize', onResize);
    let fromHash = -1;
    try { fromHash = cats.findIndex(cat => cat.c === decodeURIComponent(location.hash.slice(1))); } catch {}
    const first = setTimeout(() => openPocket(fromHash < 0 ? latest : fromHash), 700);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(first);
      if (a.raf) cancelAnimationFrame(a.raf);
      a.raf = null;
    };
  }, []);

  useEffect(() => {
    const a = anim.current;
    a.sel = sel;
    const doc = sel >= 0 && cats[sel].doc;
    const total = sel < 0 ? 0 : cats[sel].ps.length;
    const slots = Math.min(total, PAPERS_PER_PAGE) + (total > PAPERS_PER_PAGE ? 1 : 0);
    const dy = sel < 0 ? 0 : doc ? DOC_OPEN : 46 + slots * PAPER_STEP;
    for (let i = 0; i <= N; i++) a.tgt[i] = sel >= 0 && i > sel ? dy : 0;
    a.place();
    a.kick();
    const count = sel < 0 ? 0 : doc ? 1 : Math.min(PAPERS_PER_PAGE, total - page * PAPERS_PER_PAGE) + (total > PAPERS_PER_PAGE ? 1 : 0);
    const timers = [];
    for (let j = 0; j < count; j++) timers.push(setTimeout(() => setEntered(j + 1), 120 + j * 45));
    return () => timers.forEach(clearTimeout);
  }, [sel, page]);

  function openPocket(k) {
    setEntered(0);
    setPage(0);
    setSel(k);
    // 연 칸을 주소에 남겨, 글에서 뒤로 오면 그 칸이 다시 열린다. 최근 글 칸은 기본값이라 주소를 비운다
    const hash = k >= 0 && k !== latest ? `#${encodeURIComponent(cats[k].c)}` : '';
    history.replaceState(null, '', location.pathname + location.search + hash);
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
    if (best.k !== sel) openPocket(best.k);
    if (best.k !== sel || best.p !== page) { setEntered(0); setPage(best.p); }
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); openPocket(Math.min(N - 1, sel + 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); openPocket(Math.max(0, sel - 1)); }
    if (e.key === 'Escape') openPocket(-1);
  }

  const hover = on => () => { anim.current.hovering = on; if (anim.current.sel < 0) anim.current.kick(); };
  const isDoc = sel >= 0 && cats[sel].doc;
  const total = sel < 0 ? 0 : cats[sel].ps.length;
  const from = page * PAPERS_PER_PAGE;
  const papers = sel < 0 ? [] : cats[sel].ps.slice(from, from + PAPERS_PER_PAGE);
  const paged = total > PAPERS_PER_PAGE;
  const lastPage = from + papers.length >= total;
  // 가장 높은 점수의 글만 강조한다 (흔한 단어 하나만 맞은 글까지 칠하지 않게)
  const top = Math.max(0, ...cats.flatMap(cat => cat.ps.map(file => scoreOf(file.title, query))));
  const isHit = file => top > 0 && scoreOf(file.title, query) === top;
  const hitCount = cat => cat.ps.filter(isHit).length;
  const hits = cats.reduce((sum, cat) => sum + hitCount(cat), 0);

  function turnPage() {
    setEntered(0);
    setPage(lastPage ? 0 : page + 1);
  }

  return (
    <section className={styles.mock} aria-label="글 서류철">
      <div className={styles.top}>
        <span {...editor.item('status', styles.mono)}>{sel < 0 ? 'FILES / —' : isDoc ? `FILES / ${cats[sel].c} / A4` : `FILES / ${cats[sel].c} / ${pad3(total)}${paged ? ` · ${page + 1}쪽` : ''}`}</span>
        <span {...editor.item('hint', clsx(styles.hint, styles.mono))}>←→ 칸 이동 · Esc 닫기</span>
        <input
          type="search"
          {...editor.item('search', clsx(styles.search, styles.mono), true)}
          placeholder="글 찾기"
          aria-label="글 제목 검색"
          value={query}
          onChange={e => search(e.target.value)}
        />
      </div>
      <div
        ref={stageRef}
        className={styles.stage}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onMouseEnter={hover(true)}
        onMouseLeave={hover(false)}
      >
        <svg ref={svgRef} className={styles.gusset} aria-hidden="true" />
        {cats.map((cat, k) => (
          <div
            key={cat.c}
            ref={el => { pocketRefs.current[k] = el; }}
            className={clsx(styles.pocket, sel === k && styles.sel)}
            style={{ zIndex: 10 + k * 100 }}
          >
            <div className={styles.body} />
            <button type="button" className={clsx(styles.tab, query && !cat.doc && hitCount(cat) === 0 && styles.miss)} onClick={() => openPocket(sel === k ? -1 : k)} aria-expanded={sel === k}>
              <span>{cat.c}</span>
              <span className={clsx(styles.count, styles.mono)}>{cat.doc ? 'A4' : String(query ? hitCount(cat) : cat.ps.length).padStart(2, '0')}</span>
            </button>
          </div>
        ))}
        {papers.map((file, j) => {
          const props = {
            ref: el => { paperRefs.current[j] = el; },
            className: clsx(styles.paper, j < entered && styles.in, isHit(file) && styles.hit),
            style: { zIndex: 10 + sel * 100 + 1 + j },
            children: (
              <>
                <span className={clsx(styles.paperNum, styles.mono)}>{file.num}</span>
                <span className={styles.paperTitle}>{file.title}</span>
                {file.fresh && <span className={clsx(styles.fresh, styles.mono)}>NEW</span>}
                <span className={clsx(styles.paperDate, styles.mono)}>{file.side}</span>
              </>
            ),
          };
          const key = `${sel}-${page}-${file.key}`;
          return file.external
            ? <a key={key} href={file.to} target="_blank" rel="noopener noreferrer" {...props} />
            : <a key={key} href={file.to} {...props} />;
        })}
        {paged && (
          <button
            type="button"
            key={`${sel}-${page}-turn`}
            ref={el => { paperRefs.current[papers.length] = el; }}
            className={clsx(styles.paper, papers.length < entered && styles.in)}
            style={{ zIndex: 10 + sel * 100 + 1 + papers.length }}
            onClick={turnPage}
          >
            <span className={clsx(styles.paperNum, styles.mono)}>PAGE</span>
            <span className={styles.paperTitle}>{lastPage ? '처음으로 ↺' : `다음 ${Math.min(PAPERS_PER_PAGE, total - from - papers.length)}편 →`}</span>
            <span className={clsx(styles.paperDate, styles.mono)}>{from + 1}–{from + papers.length} / {total}</span>
          </button>
        )}
        {isDoc && (
          <div
            key={sel}
            ref={el => { paperRefs.current[0] = el; }}
            className={clsx(styles.paper, styles.docPaper, entered > 0 && styles.in)}
            style={{ zIndex: 10 + sel * 100 + 1 }}
          >
            <div className={styles.docScale} aria-hidden="true" inert="">
              <ResumePreview />
            </div>
            <a href="/about" className={styles.docLink} aria-label="이력서 전체 보기" />
          </div>
        )}
        <div ref={coverRef} className={styles.cover} onClick={() => openPocket(-1)}>
          <div className={styles.flap} />
          <span className={styles.btn} />
          <span className={styles.str} />
          <span className={styles.btn2} />
          <h1 {...editor.item('label', clsx(styles.lbl, styles.mono))}>HIRI.LOG</h1>
          <div {...editor.item('index', clsx(styles.idx, styles.mono))}>
            <span className={styles.role}>프론트엔드 개발자</span><br />
            {files.length} files<br />{Math.min(...years)} — {Math.max(...years)}
          </div>
        </div>
      </div>
      <div className={styles.detail} aria-live="polite">
          <div {...editor.item('detail', styles.empty)}>
            {query.trim()
              ? hits ? `'${query.trim()}' · ${hits}편` : `'${query.trim()}' — 맞는 글이 없어요.`
              : sel < 0
                ? '칸의 탭을 누르면 서류철이 벌어지면서 그 칸의 파일이 올라와요.'
                : isDoc
                  ? '이력서 칸 · 종이를 누르면 전체 이력서로 이동해요.'
                  : cats[sel].c === 'apps'
                    ? 'apps 칸 · 종이를 누르면 사이트가 열려요.'
                    : `${cats[sel].c} · ${cats[sel].ps.at(-1).side.slice(0, 7)} — ${cats[sel].ps[0].side.slice(0, 7)}`}
          </div>
      </div>
      {editor.toolbar}
    </section>
  );
}
