import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { feedHtml } from '@/src/lib/feed';
import { getPosts, permalink, excerpt } from '@/src/lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  const contents = await feedHtml(posts, context.site!);
  return rss({
    title: '히리로그 Blog',
    description: '히리로그 Blog',
    site: context.site!,
    trailingSlash: false, // 주소 끝에 / 가 붙으면 Pages 에서 404 가 난다
    customData: '<language>ko</language>',
    items: posts.map((post, index) => ({
      title: post.data.title,
      link: permalink(post),
      pubDate: post.data.date,
      description: excerpt(post),
      content: contents[index],
    })),
  });
}
