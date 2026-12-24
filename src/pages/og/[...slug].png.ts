import type { APIContext } from 'astro';
import { drawCard } from '@/src/lib/og.mjs';
import { getPosts, categoryOf, readingMinutes } from '@/src/lib/posts';
import { fileNumber, formatDate } from '@/src/lib/format';

// 글은 /og/<글 주소>.png, 나머지 쪽은 /og/home.png
export async function getStaticPaths() {
  const posts = await getPosts();
  const cards = posts.map((post, index) => {
    const category = categoryOf(post);
    return {
      params: { slug: post.id },
      props: {
        title: post.data.title,
        meta: `${formatDate(post.data.date)} · 약 ${readingMinutes(post)}분`,
        tab: category && { name: category, number: fileNumber(index, posts.length) },
      },
    };
  });
  return [{ params: { slug: 'home' }, props: { title: '히리로그', meta: '프론트엔드 개발블로그', tab: { name: 'FILES' } } }, ...cards];
}

export async function GET({ props }: APIContext<Parameters<typeof drawCard>[0]>) {
  return new Response(new Uint8Array(await drawCard(props)), { headers: { 'Content-Type': 'image/png' } });
}
