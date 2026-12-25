import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import clsx from 'clsx';
import styles from './FileDrawer.module.css'; // 다른 모듈이 덮어쓰는 규칙이 있어 아래 컴포넌트들보다 먼저 불러온다
import { pad } from '@/src/lib/format';
import AppsFolder, { DECOR } from './AppsFolder';
import Cover from './Cover';
import { Papers, PortfolioSheet } from './Papers';
import { BlankPocket, Pocket } from './Pocket';
import StickerBoard from './StickerBoard';
import Toolbar from './Toolbar';
import { bestMatch, catsOf, filesOf, periodOf, scoreOf } from './cabinet';
import { usePocketSpring } from './pocket-spring';
import { attachPull } from './pull';
import { useShortcuts } from './shortcuts';
import { useStageLayout, useTallTitles } from './stage-layout';

const MORPH_MS = 480;

// 필름 서류철: 칸마다 반투명 필름 너머로 최근 글이 비치고, 탭을 누르면 그 칸이 펼쳐져 글 종이가 겹쳐 보인다.
// posts: 최신순 [{ title, permalink, date, category, preview }] — index.astro 가 글 모음에서 만들어 넘긴다. 홈의 유일한 섬(client:load).
// apps: src/lib/apps.js 가 프로젝트 목록에서 만든 앱 종이. children: 포트폴리오 미리보기 — 둘 다 빌드 때 만들어 그 내용이 브라우저 JS 에 안 실리게 한다.
// 여기에는 열린 칸·쪽·검색·보기 방식 상태만 두고, 그리는 일과 움직임은 옆 파일들이 맡는다.
export default function FileDrawer({ posts, apps, children }) {
  // 빌드 때와 보는 때의 날짜가 달라 NEW 는 붙은 뒤에만 정한다 (서버 HTML 과 첫 화면을 같게)
  const [now, setNow] = useState(null);
  useEffect(() => setNow(Date.now()), []);
  const files = filesOf(posts, now);
  const cats = catsOf(files, apps);
  const stickers = [...apps, ...DECOR];
  // apps 뒤와 포트폴리오 앞에 안 눌리는 빈 칸을 하나씩 끼운다 (칸 번호 k 는 cats 기준 그대로)
  const slots = cats.map((cat, k) => ({ cat, k }));
  slots.splice(cats.length - 1, 0, { blank: 'blank-end' });
  slots.splice(1, 0, { blank: 'blank-start' });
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
  const drawerRef = useRef(null);
  const docRef = useRef(null);
  const searchRef = useRef(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // 서버 HTML 은 서류철이라, 저장된 모드는 첫 화면을 그리기 전에 바꾼다 (stage 는 data-ready 전까지 숨김)
  useLayoutEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem('home-view'); } catch {}
    if (saved === 'folder') setMode('folder');
  }, []);

  useStageLayout({ mode, stageRef, drawerRef, docRef });
  useEffect(() => attachPull(drawerRef.current), []);
  const tall = useTallTitles(drawerRef);
  const { openRefs, shownRef, hover } = usePocketSpring({ count: cats.length, sel, page, tall, drawerRef });
  useShortcuts({ mode, sel, page, cats, stageRef, searchRef, setPage, openPocket });

  useEffect(() => {
    let fromHash = -1;
    try { fromHash = cats.findIndex(cat => cat.c === decodeURIComponent(location.hash.slice(1))); } catch {}
    const first = setTimeout(() => openPocket(modeRef.current === 'folder' ? appsK : fromHash < 0 ? latest : fromHash), 150);
    return () => {
      clearTimeout(first);
      clearTimeout(morphRef.current);
    };
  }, []);

  function openPocket(k, keepPage = false) {
    if (!keepPage) setPage(0);
    setSel(k);
    // 연 칸을 주소에 남겨, 글에서 뒤로 오면 그 칸이 다시 열린다. 최근 글 칸은 기본값이라 주소를 비운다
    const hash = k >= 0 && k !== latest ? `#${encodeURIComponent(cats[k].c)}` : '';
    history.replaceState(null, '', location.pathname + location.search + hash);
  }

  const close = () => openPocket(-1);
  const toggle = k => openPocket(sel === k ? -1 : k);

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

  // 가장 맞는 글이 있는 칸·쪽을 연다
  function search(value) {
    setQuery(value);
    const best = bestMatch(cats, value);
    if (!best) return;
    if (mode === 'folder' && best.k !== appsK) { switchMode('drawer', best.k); return; }
    if (best.k !== sel) openPocket(best.k);
    if (best.k !== sel || best.p !== page) setPage(best.p);
  }

  function openBest() {
    const best = bestMatch(cats, query);
    if (!best) return;
    if (best.file.external) window.open(best.file.to, '_blank', 'noopener');
    else location.href = best.file.to;
  }

  // 가장 높은 점수의 글만 강조한다 (흔한 단어 하나만 맞은 글까지 칠하지 않게)
  const top = Math.max(0, ...cats.flatMap(cat => cat.ps.map(file => scoreOf(file.title, query))));
  const isHit = file => top > 0 && scoreOf(file.title, query) === top;
  const hitCount = cat => cat.ps.filter(isHit).length;
  const opened = cats[sel];
  const shown = shownRef.current;

  return (
    <main className={styles.fh}>
      <Toolbar
        mode={mode}
        query={query}
        noHit={query.trim() !== '' && top === 0}
        searchRef={searchRef}
        onDrawer={() => switchMode('drawer')}
        onFolder={() => switchMode('folder', appsK)}
        onSearch={search}
        onEnter={openBest}
        onClose={close}
      />
      <div ref={stageRef} className={styles.stage} data-mode={mode}>
        <div
          ref={drawerRef}
          className={clsx(styles['fh-folder'], styles.drawerLayer)}
          inert={mode !== 'drawer'}
          onMouseEnter={hover(true)}
          onMouseLeave={hover(false)}
        >
          <div className={styles['fh-stack']} style={{ '--last': slots.length - 1 }}>
            <div className={styles['fh-back']} aria-hidden="true" />
            {slots.map(({ cat, k, blank }, i) => (blank ? <BlankPocket key={blank} index={i} /> : (
              <Pocket
                key={cat.c}
                index={i}
                id={`fh-p${k}`}
                name={cat.c}
                count={cat.doc ? '' : pad(query ? hitCount(cat) : cat.ps.length)}
                open={sel === k}
                miss={query && !cat.doc && hitCount(cat) === 0}
                openRef={el => { openRefs.current[k] = el; }}
                onToggle={() => toggle(k)}
              >
                {cat.doc ? <PortfolioSheet docRef={docRef}>{children}</PortfolioSheet> : (
                  <Papers
                    files={cat.ps}
                    page={sel === k ? page : 0}
                    prevPage={shown.sel === k ? shown.page : 0}
                    tall={tall}
                    isHit={isHit}
                    onPage={setPage}
                  />
                )}
              </Pocket>
            )))}
          </div>
          <Cover newest={newest} closed={sel < 0} onClose={close}>
            {!opened ? (
              <><b>개발자</b><br />{files.length} files, {Math.min(...years)} — {Math.max(...years)}</>
            ) : opened.doc ? (
              <><b>{opened.c}</b><br />개발자</>
            ) : (
              <><b>{opened.c}</b> / {pad(opened.ps.length, 3)}{mode === 'drawer' && ` · ${page + 1}쪽`}<br />{periodOf(opened.ps)}</>
            )}
          </Cover>
          <StickerBoard icons={stickers} />
        </div>
        <div
          className={styles.folderLayer}
          inert={mode !== 'folder'}
          onClick={e => { if (e.target === e.currentTarget) close(); }}
        >
          <AppsFolder
            cat={cats[appsK]}
            open={sel === appsK}
            query={query}
            isHit={isHit}
            onToggle={() => toggle(appsK)}
            onShowAll={() => switchMode('drawer', appsK)}
          />
        </div>
      </div>
    </main>
  );
}
