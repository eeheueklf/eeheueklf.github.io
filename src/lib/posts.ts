import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES } from '@/src/data/categories.js';

type Entry = CollectionEntry<'blog'>;
export type Post = Entry & { data: Entry['data'] & { title: string; date: Date } };

export const permalink = (post: Post) => `/blog/${post.id}`;

export const categoryOf = (post: Post): string | undefined =>
  CATEGORIES.find(category => post.id.startsWith(`${category.folder}/`))?.name;

// 최신순. 번호(No.)는 이 순서로 매긴다.
// draft 는 개발 서버에서만 보인다. 제목·날짜 없는 초안은 주소·0 날짜로 채운다
export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('blog', entry => import.meta.env.DEV || !entry.data.draft);
  return entries
    .map(entry => ({ ...entry, data: { ...entry.data, title: entry.data.title ?? entry.id, date: entry.data.date ?? new Date(0) } }))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const fileNumber = (index: number, total: number) => `No.${String(total - index).padStart(3, '0')}`;

// 본문 첫 문단을 요약으로 (메타 description·RSS)
export function excerpt(post: Post) {
  const html = post.rendered?.html ?? '';
  const first = /<p>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '';
  return first.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#x26': '&', '#x3C': '<', '#x27': "'", '#39': "'" };
const PREVIEW_LENGTH = 220;

// 홈에서 종이를 당기면 보이는 본문 첫머리. 시리즈 안내 같은 상자는 건너뛰고 문단만 이어 붙인다
export function preview(post: Post) {
  const html = (post.rendered?.html ?? '').replace(/<div class="theme-admonition[\s\S]*?<\/div>\s*<\/div>/g, '');
  const text = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)]
    .map(match => match[1].replace(/<[^>]+>/g, ''))
    .join(' ')
    .replace(/&([#\w]+);/g, (whole, name) => ENTITIES[name] ?? whole)
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH).trimEnd()}…` : text;
}

// 한국어 1분에 500자쯤 읽는다고 보고, 태그·공백을 뺀 본문 글자 수로 잰다
export function readingMinutes(post: Post) {
  const text = (post.rendered?.html ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
  return Math.max(1, Math.round(text.length / 500));
}

const pad = (n: number) => String(n).padStart(2, '0');
export const formatDate = (date: Date) => `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
