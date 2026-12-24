import type { APIContext } from 'astro';
import { feedHtml } from '@/src/lib/feed';
import { getPosts, permalink, excerpt } from '@/src/lib/posts';

const escape = (text: string) => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

// Docusaurus 때부터 있던 Atom 피드 주소를 그대로 둔다 (@astrojs/rss 는 RSS 만 만든다)
export async function GET(context: APIContext) {
  const site = context.site!;
  const posts = await getPosts();
  const contents = await feedHtml(posts, site);
  const entries = posts.map((post, index) => {
    const url = new URL(permalink(post), site).href;
    return `<entry><title>${escape(post.data.title)}</title><id>${url}</id><link href="${url}"/><updated>${post.data.date.toISOString()}</updated><summary>${escape(excerpt(post))}</summary><content type="html">${escape(contents[index])}</content></entry>`;
  });
  const updated = posts[0]?.data.date.toISOString() ?? new Date(0).toISOString();
  const xml = `<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ko"><title>히리로그 Blog</title><id>${new URL('/blog', site).href}</id><link href="${new URL('/blog', site).href}"/><link rel="self" href="${new URL('/blog/atom.xml', site).href}"/><updated>${updated}</updated>${entries.join('')}</feed>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
