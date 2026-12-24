import { useEffect, useRef } from 'preact/hooks';

const STIFFNESS = 100;
const DAMPING = 16;
const SUBSTEP = 1 / 120;
const BREATHE = 7;
const PAGE_MS = 600;

// 칸 여닫기·쪽 넘기기는 용수철로 펼친 높이를 따라가고, 모두 닫힌 채 서류철에 포인터를 올리면 칸 사이가 벌어진다.
// 높이는 매 프레임 계산해 style 에 바로 쓴다(React 상태로 두면 프레임마다 다시 그려야 해서).
// openRefs: 칸마다 펼쳐지는 부분. shownRef: 바로 앞에 그린 칸·쪽 (그리는 동안에만 읽는다)
export function usePocketSpring({ count, sel, page, tall, drawerRef }) {
  const openRefs = useRef([]);
  const shownRef = useRef({ sel: -1, page: 0 });
  const anim = useRef(null);
  if (!anim.current) {
    anim.current = { h: new Array(count).fill(0), vel: new Array(count).fill(0), sel: -1, breathe: 0, hovering: false, last: 0, raf: null, kick: () => {} };
  }

  // 종이 더미 높이가 바뀌는 동안 칸 높이도 따라가게 한다
  useEffect(() => {
    anim.current.paging = performance.now() + PAGE_MS;
    anim.current.kick();
  }, [tall]);

  useEffect(() => {
    const a = anim.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = now => {
      const dt = a.last ? Math.min(0.064, (now - a.last) / 1000) : 1 / 60;
      a.last = now;
      let moving = false;
      // 높이는 모두 먼저 재고 나서 쓴다 (번갈아 하면 칸마다 레이아웃을 다시 계산한다)
      const fulls = openRefs.current.map(el => el.firstChild.firstChild.offsetHeight);
      openRefs.current.forEach((el, k) => {
        const clip = el.firstChild;
        const full = fulls[k];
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

  // 아래 두 effect 는 순서를 지킨다: 앞에 그린 칸·쪽과 견준 뒤에 새로 적는다
  useEffect(() => {
    if (shownRef.current.sel === sel && shownRef.current.page !== page) anim.current.paging = performance.now() + PAGE_MS;
    anim.current.sel = sel;
    anim.current.kick();
  }, [sel, page]);

  useEffect(() => { shownRef.current = { sel, page }; });

  const hover = on => () => { anim.current.hovering = on; anim.current.kick(); };
  return { openRefs, shownRef, hover };
}
