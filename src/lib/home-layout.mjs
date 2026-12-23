// 홈 편집 모드에서 옮길 수 있는 요소와, 저장 전에 값을 거르는 규칙.
// 브라우저(FileDrawer)와 개발 서버의 저장 미들웨어(astro.config.mjs)가 같이 쓴다.
export const HOME_LAYOUT_IDS = ['status', 'hint', 'search', 'label', 'index', 'detail'];

const LIMIT = 400;

const clamp = n => Math.max(-LIMIT, Math.min(LIMIT, Math.round(n)));

// { id: { x, y } } 에서 아는 요소·유한한 숫자만 남기고, 제자리(0, 0)는 뺀다
export function sanitizeLayout(input) {
  const layout = {};
  if (!input || typeof input !== 'object') return layout;
  for (const id of HOME_LAYOUT_IDS) {
    const { x, y } = input[id] ?? {};
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const pos = { x: clamp(x), y: clamp(y) };
    if (pos.x || pos.y) layout[id] = pos;
  }
  return layout;
}
