// 종이 당겨 보기: [data-pull] 이 붙은 종이(목록·포트폴리오·표지 구멍의 최근 글)를 잡아 끌어 올리면 아래에 가려 있던 본문 첫머리가 드러나고, 끝까지 당겨 놓으면 글이 열린다.
// 마우스는 바로 위로 끌고, 터치는 스크롤과 구분하려고 잠깐 누르고 있다가 끈다.
// 당긴 거리는 매 프레임 style 에 바로 쓴다 (모양은 Papers.module.css 와 Cover.module.css 의 [data-pulled]).
const DRAG_START = 6;
const HOLD_MS = 220;
const HOLD_SLOP = 8;
const OPEN_AT = 150;
const MAX_PULL = 172;
const BACK_MS = 380;
// 첫 방문 안내: 칸이 다 펼쳐진 뒤 맨 위 종이가 한 번 올라왔다 들어간다
const HINT_AFTER_MS = 1600;
const HINT_SHOW_MS = 1900;
const HINT_PULL = 40;
const SEEN_KEY = 'home-pull-seen';

// 끝을 지나면 고무줄처럼 덜 따라온다
const rubber = p => (p <= MAX_PULL ? p : MAX_PULL + (1 - Math.exp(-(p - MAX_PULL) / 80)) * 26);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function attachPull(root) {
  let g = null;
  let swallow = false;
  const back = new Map();
  let hintTimer = null;
  let hinted = null;

  const pocketOf = paper => paper.closest('[data-pull-pocket]');

  function clean(paper) {
    clearTimeout(back.get(paper));
    back.delete(paper);
    delete paper.dataset.pulled;
    paper.style.removeProperty('--pull');
    paper.style.removeProperty('--lean');
    const pocket = pocketOf(paper);
    if (pocket && !pocket.querySelector('[data-pulled]')) delete pocket.dataset.pulling;
  }

  function putBack(paper) {
    paper.dataset.pulled = 'back';
    paper.style.setProperty('--pull', '0px');
    paper.style.setProperty('--lean', '0deg');
    back.set(paper, setTimeout(() => clean(paper), BACK_MS));
  }

  function grab() {
    clearTimeout(g.hold);
    markSeen();
    for (const paper of [...back.keys()]) clean(paper);
    g.active = true;
    g.paper.dataset.pulled = '';
    const pocket = pocketOf(g.paper);
    if (pocket) pocket.dataset.pulling = '';
    g.paper.setPointerCapture(g.id);
    draw(g.x, g.y);
  }

  function markSeen() {
    try { localStorage.setItem(SEEN_KEY, '1'); } catch {}
  }

  function hint() {
    // 폴더 보기면 서류철은 가려져 있다 (inert). 못 본 안내를 본 것으로 치지 않는다
    if (root.inert) return;
    const paper = root.querySelector('[data-pull-open] [data-paper]:not([inert])');
    const { top = -1, bottom = 0 } = paper?.getBoundingClientRect() ?? {};
    if (g || document.hidden || !paper?.querySelector('[data-preview]') || !paper.checkVisibility({ visibilityProperty: true })) return;
    if (top < 0 || bottom > window.innerHeight) return;
    markSeen();
    hinted = paper;
    paper.dataset.pulled = 'hint';
    pocketOf(paper).dataset.pulling = '';
    paper.style.setProperty('--pull', '0px');
    void paper.offsetWidth;
    paper.style.setProperty('--pull', `${HINT_PULL}px`);
    hintTimer = setTimeout(stopHint, HINT_SHOW_MS);
  }

  // 무엇이든 누르면 안내는 물러난다
  function stopHint() {
    clearTimeout(hintTimer);
    if (hinted) putBack(hinted);
    hinted = null;
  }

  function draw(x, y) {
    g.pull = rubber(Math.max(0, g.y - y));
    g.paper.dataset.pulled = g.pull >= OPEN_AT ? 'open' : '';
    g.paper.style.setProperty('--pull', `${g.pull + (g.touch ? 6 : 0)}px`);
    g.paper.style.setProperty('--lean', `${clamp((x - g.x) / 50, -2.5, 2.5)}deg`);
  }

  function down(e) {
    swallow = false;
    if (g || e.button !== 0 || !e.isPrimary || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const paper = e.target.closest('[data-pull]');
    if (!paper || !paper.querySelector('[data-preview]')) return;
    g = { paper, id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', active: false, pull: 0 };
    if (g.touch) g.hold = setTimeout(grab, HOLD_MS);
  }

  function move(e) {
    if (!g || g.id !== e.pointerId) return;
    if (!g.active) {
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      if (g.touch) {
        if (Math.hypot(dx, dy) > HOLD_SLOP) end();
        return;
      }
      if (-dy < DRAG_START || -dy < Math.abs(dx)) return;
      grab();
    }
    draw(e.clientX, e.clientY);
  }

  function end() {
    clearTimeout(g.hold);
    g = null;
  }

  function up(e) {
    if (!g || g.id !== e.pointerId) return;
    const { active, paper, pull } = g;
    end();
    if (!active) return;
    // 끌고 난 뒤 따라오는 click 은 삼키고, 다 당겼을 때만 직접 연다
    swallow = true;
    if (e.type !== 'pointerup' || pull < OPEN_AT) { putBack(paper); return; }
    // 새 탭으로 열리면 이 화면이 남으니 종이를 돌려놓는다. 같은 탭이면 당긴 자리에서 글로 이어진다
    const link = paper.querySelector('[data-pull-link]') ?? paper;
    if (link.target === '_blank') putBack(paper);
    swallow = false;
    link.click();
    swallow = true;
  }

  function click(e) {
    if (!swallow) return;
    swallow = false;
    e.preventDefault();
    e.stopPropagation();
  }

  // 종이를 쥔 동안은 화면이 스크롤되지 않고, 길게 누르기 메뉴도 뜨지 않게
  const hold = e => { if (g?.active) e.preventDefault(); };
  // 브라우저가 링크를 끌고 가면 pointercancel 이 나서 당기기가 끊긴다. 서류철 안에서는 어떤 링크·그림도 끌려 나오지 않게
  const noDrag = e => e.preventDefault();
  // 뒤로 가기 캐시로 돌아오면 당겨 둔 종이를 제자리에 (돌아오는 전환이 그 자리를 찍기 전에)
  const restore = () => {
    clearTimeout(hintTimer);
    hinted = null;
    root.querySelectorAll('[data-pulled]').forEach(clean);
  };

  const events = [
    [root, 'pointerdown', down], [root, 'pointermove', move], [root, 'pointerup', up], [root, 'pointercancel', up],
    [root, 'click', click, true], [root, 'contextmenu', hold], [root, 'dragstart', noDrag],
    [root, 'touchmove', hold, { passive: false }], [window, 'pageshow', e => { if (e.persisted) restore(); }],
    [window, 'pointerdown', stopHint, true], [window, 'keydown', stopHint, true],
  ];
  events.forEach(([target, ...args]) => target.addEventListener(...args));
  let seen = true;
  try { seen = localStorage.getItem(SEEN_KEY) !== null; } catch {}
  if (!seen && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) hintTimer = setTimeout(hint, HINT_AFTER_MS);
  return () => {
    if (g) end();
    restore();
    events.forEach(([target, ...args]) => target.removeEventListener(...args));
  };
}
