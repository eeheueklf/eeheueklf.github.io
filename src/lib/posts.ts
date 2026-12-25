import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES } from '@/src/data/categories.js';

type Entry = CollectionEntry<'blog'>;
export type Post = Entry & { data: Entry['data'] & { title: string; date: Date } };

export const permalink = (post: Post) => `/blog/${post.id}`;

export const categoryOf = (post: Post): string | undefined =>
  CATEGORIES.find(category => post.id.startsWith(`${category.folder}/`))?.name;

// 같은 시리즈 글을 1편부터. posts 는 최신순이라 뒤집는다. 혼자뿐이면 아직 시리즈가 아니다
export function seriesOf(post: Post, posts: Post[]): Post[] {
  if (!post.data.series) return [];
  const series = posts.filter(other => other.data.series === post.data.series).reverse();
  return series.length > 1 ? series : [];
}

// 최신순. 날짜가 같으면 주소순. 번호(No.)는 이 순서로 매긴다 (format.ts 의 fileNumber).
// draft 는 개발 서버에서만 보인다. 제목·날짜 없는 초안은 주소·0 날짜로 채운다
export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('blog', entry => import.meta.env.DEV || !entry.data.draft);
  return entries
    .map(entry => ({ ...entry, data: { ...entry.data, title: entry.data.title ?? entry.id, date: entry.data.date ?? new Date(0) } }))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || (a.id < b.id ? -1 : 1));
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#x26': '&', '#x3C': '<', '#x27': "'", '#39': "'" };

const plain = (html: string) =>
  html
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&([#\w]+);/g, (whole, name) => ENTITIES[name] ?? whole)
    .replace(/\s+/g, ' ')
    .trim();

const clip = (text: string, length: number) => (text.length > length ? `${text.slice(0, length).trimEnd()}…` : text);

// 본문 문단들. 시리즈 안내 같은 상자는 건너뛴다
const paragraphs = (post: Post) =>
  [...(post.rendered?.html ?? '').replace(/<div class="theme-admonition[\s\S]*?<\/div>\s*<\/div>/g, '').matchAll(/<p>([\s\S]*?)<\/p>/g)].map(match => match[1]);

const EXCERPT_LENGTH = 150;

// 검색 결과·링크 공유·피드에 뜨는 설명. 글에 description 이 없으면 본문 첫머리로 만든다.
// '띵타운 성장 기록!!' 같은 기울임 머리말·사진 설명과 아주 짧은 문단은 내용을 알려 주지 않아서 뺀다
export function excerpt(post: Post) {
  if (post.data.description) return post.data.description;
  const text = paragraphs(post)
    .filter(html => !/^\s*(<a [^>]*>)?<em>/.test(html.replace(/<img[^>]*>/g, '')))
    .map(plain)
    .filter(paragraph => paragraph.length >= 20)
    .join(' ');
  return clip(text, EXCERPT_LENGTH);
}

const PREVIEW_LENGTH = 220;

// 홈에서 종이를 당기면 보이는 본문 첫머리
export const preview = (post: Post) => clip(paragraphs(post).map(plain).filter(Boolean).join(' '), PREVIEW_LENGTH);

// 한국어 1분에 500자쯤 읽는다고 보고, 태그·공백을 뺀 본문 글자 수로 잰다
export function readingMinutes(post: Post) {
  const text = (post.rendered?.html ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
  return Math.max(1, Math.round(text.length / 500));
}
