// 서류철에 꽂을 것들: 글과 앱을 칸으로 나누고, 제목으로 찾는다 (화면과 상관없는 계산만)
import { CATEGORIES } from '@/src/data/categories';
import { fileNumber, formatDate } from '@/src/lib/format';

export const PAPERS_PER_PAGE = 8;
const NEW_DAYS = 14;

// posts 는 최신순. now 가 null 이면(붙기 전) NEW 를 달지 않는다
export function filesOf(posts, now) {
  return posts.map((post, i) => ({
    key: post.permalink,
    num: fileNumber(i, posts.length),
    title: post.title,
    side: formatDate(new Date(post.date)),
    category: post.category,
    preview: post.preview,
    to: post.permalink,
    fresh: now !== null && now - new Date(post.date).getTime() < NEW_DAYS * 864e5,
  }));
}

// 칸: apps → 글 카테고리들 → 포트폴리오. 빈 카테고리는 뺀다
export function catsOf(files, apps) {
  return [
    { c: 'apps', ps: apps },
    ...CATEGORIES.map(({ name }) => ({ c: name, ps: files.filter(file => file.category === name) })),
    { c: '포트폴리오', doc: true, ps: [] },
  ].filter(cat => cat.doc || cat.ps.length > 0);
}

// 서류철에 보일 때만 제목 속 이모지를 뺀다
export const plain = title => title.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

export function periodOf(files) {
  const months = files.flatMap(file => file.side.match(/\d{4}\.\d{2}/g) ?? []).sort();
  return `${months[0]} — ${months[months.length - 1]}`;
}

// 검색어 전체가 제목에 있으면 단어 수만큼 더 쳐준다. 0 이면 맞지 않는 글
export function scoreOf(title, query) {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const t = title.toLowerCase();
  const terms = q.split(/\s+/);
  const n = terms.filter(term => t.includes(term)).length;
  return n && n + (t.includes(q) ? terms.length : 0);
}

// 가장 맞는 글과 그 글이 있는 칸·쪽. 점수가 같으면 앞 칸, 같은 칸이면 최신 글
export function bestMatch(cats, query) {
  let best = null;
  cats.forEach((cat, k) => cat.ps.forEach((file, i) => {
    const score = scoreOf(file.title, query);
    if (score > (best ? best.score : 0)) best = { score, k, p: Math.floor(i / PAPERS_PER_PAGE), file };
  }));
  return best;
}
