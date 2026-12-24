// 폴더 보기의 아이콘 던지기. 아이콘을 원으로 보고, 책상 위에서 미끄러지듯 움직이며 벽·폴더·서로에게 튕긴다.
// 좌표는 폴더 기준점이 (0, 0) 인 확대 전(--s) px. 옮긴 만큼만 translate 에, 도는 각도는 안쪽 그림의 rotate 에 쓴다
// (React 상태로 두면 프레임마다 다시 그려야 해서 style 에 바로 쓴다).
import { FOLDER_BOTTOM, FOLDER_TOP, fanY } from './folder-layout';

const RADIUS = 32;
const DRAG_START = 4;
const FRICTION = 1.5;
const WALL_BOUNCE = 0.72;
const HIT_BOUNCE = 0.9;
const MAX_SPEED = 2800;
const STOP_SPEED = 6;
const SUBSTEP = 1 / 240;
const SAMPLE_MS = 80;
const CARD_CENTER_Y = -26;
// 폴더 몸통과 그 아래 이름표. 밑으로는 못 지나가게 바닥까지 막는다
const FOLDER = { x: 100, top: -30 };

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function createToss(files, draggingClass) {
  const folder = files.closest('[data-folder]');
  const stage = files.closest('[data-mode]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const items = [...files.children];
  const bodies = items.map((li, i) => ({
    el: li.firstElementChild, img: li.querySelector('img'), t: i - (items.length - 1) / 2,
    dx: 0, dy: 0, vx: 0, vy: 0, a: 0, w: 0, loose: false, grab: null,
  }));
  let raf = null;
  let last = 0;
  let wall = 0;
  let scale = 1;

  // 화면 폭에 따라 달라지는 값 (--s, --gap 은 FileDrawer 의 place() 가 쓴다)
  function layout() {
    scale = parseFloat(folder.style.getPropertyValue('--s')) || 1;
    const gap = parseFloat(folder.style.getPropertyValue('--gap')) || 86;
    wall = stage.clientWidth / 2 / scale - RADIUS;
    for (const b of bodies) {
      b.bx = gap * b.t;
      b.by = fanY(b.t) + CARD_CENTER_Y;
    }
  }

  function loosen(b) {
    if (b.loose) return;
    // 가리켜서 들려 있던 만큼(CSS translate)에서 이어 간다
    const [x, y = '0'] = getComputedStyle(b.el).translate.split(' ');
    b.dx = parseFloat(x) || 0;
    b.dy = parseFloat(y) || 0;
    b.loose = true;
    b.el.dataset.loose = '';
  }

  function draw(b) {
    if (!b.loose) return;
    b.el.style.translate = `${b.dx}px ${b.dy}px`;
    b.img.style.rotate = `${b.a}rad`;
  }

  // 벽과 폴더 밖으로 밀어내고 튕긴다
  function bound(b) {
    let x = b.bx + b.dx;
    let y = b.by + b.dy;
    const bounce = (nx, ny) => {
      const vn = b.vx * nx + b.vy * ny;
      if (vn >= 0) return;
      b.vx -= (1 + WALL_BOUNCE) * vn * nx;
      b.vy -= (1 + WALL_BOUNCE) * vn * ny;
      b.w += (b.vx * -ny + b.vy * nx) / RADIUS * 0.25;
    };
    const px = clamp(x, -FOLDER.x, FOLDER.x);
    const py = Math.max(y, FOLDER.top);
    const d = Math.hypot(x - px, y - py);
    if (d === 0) {
      // 폴더 안에 놓았으면 가까운 쪽으로 꺼낸다
      const up = y - FOLDER.top;
      const side = FOLDER.x - Math.abs(x);
      if (up < side) { y = FOLDER.top - RADIUS; bounce(0, -1); }
      else { const s = Math.sign(x) || 1; x = s * (FOLDER.x + RADIUS); bounce(s, 0); }
    } else if (d < RADIUS) {
      const nx = (x - px) / d;
      const ny = (y - py) / d;
      x = px + nx * RADIUS;
      y = py + ny * RADIUS;
      bounce(nx, ny);
    }
    if (x < -wall) { x = -wall; bounce(1, 0); }
    if (x > wall) { x = wall; bounce(-1, 0); }
    if (y < RADIUS - FOLDER_TOP) { y = RADIUS - FOLDER_TOP; bounce(0, 1); }
    if (y > FOLDER_BOTTOM - RADIUS) { y = FOLDER_BOTTOM - RADIUS; bounce(0, -1); }
    b.dx = x - b.bx;
    b.dy = y - b.by;
  }

  function collide(p, q) {
    const x = q.bx + q.dx - p.bx - p.dx;
    const y = q.by + q.dy - p.by - p.dy;
    const d = Math.hypot(x, y) || 0.01;
    const overlap = RADIUS * 2 - d;
    if (overlap <= 0) return;
    loosen(p);
    loosen(q);
    const nx = x / d;
    const ny = y / d;
    // 손에 쥔 아이콘은 밀리지 않는다
    const mp = p.grab ? 0 : 1;
    const mq = q.grab ? 0 : 1;
    const m = mp + mq;
    if (!m) return;
    p.dx -= nx * overlap * mp / m; p.dy -= ny * overlap * mp / m;
    q.dx += nx * overlap * mq / m; q.dy += ny * overlap * mq / m;
    const rx = q.vx - p.vx;
    const ry = q.vy - p.vy;
    const vn = rx * nx + ry * ny;
    if (vn >= 0) return;
    const j = -(1 + HIT_BOUNCE) * vn / m;
    p.vx -= j * nx * mp; p.vy -= j * ny * mp;
    q.vx += j * nx * mq; q.vy += j * ny * mq;
    const slide = (ry * nx - rx * ny) / RADIUS * 0.3;
    if (mp) p.w += slide;
    if (mq) q.w += slide;
  }

  function step(h) {
    const slow = Math.exp(-FRICTION * h);
    for (const b of bodies) {
      if (!b.loose || b.grab) continue;
      const speed = Math.hypot(b.vx, b.vy);
      const k = speed > MAX_SPEED ? MAX_SPEED / speed : slow;
      b.vx *= k; b.vy *= k;
      b.dx += b.vx * h; b.dy += b.vy * h;
      // 돌다가 느려지면 가까운 바로 선 자세로 돌아온다
      const upright = Math.round(b.a / (2 * Math.PI)) * 2 * Math.PI;
      b.w += ((upright - b.a) * 30 - b.w * 2.5) * h;
      b.a += b.w * h;
      bound(b);
    }
    for (let i = 0; i < bodies.length; i++) for (let k = i + 1; k < bodies.length; k++) {
      if (bodies[i].loose || bodies[k].loose) collide(bodies[i], bodies[k]);
    }
  }

  function frame(now) {
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
    last = now;
    for (const b of bodies) {
      // 쥔 채 멈춰 있으면 부딪힌 아이콘을 튕겨 내지 않게
      if (b.grab && now - b.grab.at > SAMPLE_MS) { b.vx = 0; b.vy = 0; }
    }
    for (let t = 0; t < dt; t += SUBSTEP) step(Math.min(SUBSTEP, dt - t));
    let moving = false;
    for (const b of bodies) {
      if (!b.loose) continue;
      if (b.grab) moving = true;
      else if (Math.hypot(b.vx, b.vy) > STOP_SPEED || Math.abs(b.w) > 0.05 || Math.abs(Math.sin(b.a / 2)) > 0.01) moving = true;
      else { b.vx = 0; b.vy = 0; b.w = 0; b.a = 0; }
      draw(b);
    }
    raf = moving ? requestAnimationFrame(frame) : null;
    if (!moving) last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const bodyOf = e => bodies.find(b => b.el === e.currentTarget);
  const onResize = () => {
    layout();
    for (const b of bodies) if (b.loose) { bound(b); draw(b); }
  };
  window.addEventListener('resize', onResize);

  return {
    down(e) {
      if (e.button !== 0 || !e.isPrimary) return;
      const b = bodyOf(e);
      layout();
      b.el.setPointerCapture(e.pointerId);
      // 날아가는 아이콘을 잡은 것은 링크를 누른 것이 아니다
      const caught = Math.hypot(b.vx, b.vy) > 40;
      b.moved = caught;
      b.grab = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: b.dx, dy: b.dy, at: performance.now(), trail: [] };
      b.vx = 0; b.vy = 0;
      if (caught) b.el.classList.add(draggingClass);
    },
    move(e) {
      const b = bodyOf(e);
      const g = b.grab;
      if (!g || g.id !== e.pointerId) return;
      if (!b.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < DRAG_START) return;
      if (!b.loose) { loosen(b); g.dx = b.dx; g.dy = b.dy; }
      b.moved = true;
      b.el.classList.add(draggingClass);
      b.dx = g.dx + (e.clientX - g.x) / scale;
      b.dy = g.dy + (e.clientY - g.y) / scale;
      const now = performance.now();
      g.at = now;
      g.trail.push({ x: e.clientX, y: e.clientY, now });
      while (now - g.trail[0].now > SAMPLE_MS) g.trail.shift();
      const from = g.trail[0];
      const t = Math.max(0.016, (now - from.now) / 1000);
      if (reduce.matches) { bound(b); draw(b); return; }
      b.vx = (e.clientX - from.x) / scale / t;
      b.vy = (e.clientY - from.y) / scale / t;
      const { vx, vy } = b;
      bound(b);
      // 벽에 대고 밀어도 손의 속도는 그대로다
      b.vx = vx; b.vy = vy; b.w = 0;
      kick();
    },
    up(e) {
      const b = bodyOf(e);
      const g = b.grab;
      if (!g || g.id !== e.pointerId) return;
      b.grab = null;
      b.el.classList.remove(draggingClass);
      if (!b.moved) return;
      if (reduce.matches || e.type === 'pointercancel' || performance.now() - g.at > SAMPLE_MS) { b.vx = 0; b.vy = 0; }
      b.w = clamp(b.vx / 160, -14, 14);
      if (!reduce.matches) kick();
    },
    click(e) {
      if (bodyOf(e).moved) e.preventDefault();
    },
    // 폴더를 닫으면 흩어진 아이콘을 제자리로 돌린다 (빨려 들어가는 모양은 CSS transition)
    reset() {
      cancelAnimationFrame(raf);
      raf = null;
      last = 0;
      for (const b of bodies) {
        Object.assign(b, { dx: 0, dy: 0, vx: 0, vy: 0, a: 0, w: 0, loose: false, grab: null, moved: false });
        delete b.el.dataset.loose;
        b.el.classList.remove(draggingClass);
        b.el.style.translate = '';
        b.img.style.rotate = '';
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    },
  };
}
