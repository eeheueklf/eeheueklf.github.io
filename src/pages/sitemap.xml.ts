import type { APIContext } from 'astro';
import { getPosts, permalink } from '@/src/lib/posts';

// 검색 콘솔에 등록된 /sitemap.xml 주소를 그대로 쓴다 (@astrojs/sitemap 은 sitemap-index.xml 을 만든다)
export async function GET(context: APIContext) {
  const paths = ['/', '/about', ...(await getPosts()).map(permalink)];
  const urls = paths
    .map(path => `<url><loc>${new URL(path, context.site).href}</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>`)
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
