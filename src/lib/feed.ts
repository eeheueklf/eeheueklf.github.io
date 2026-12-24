import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import type { Post } from '@/src/lib/posts';

// 피드에 넣을 본문. post.rendered.html 에는 이미지 주소가 아직 없어서 글 쪽처럼 그려서 쓰고,
// 리더에서는 / 로 시작하는 주소가 열리지 않으니 사이트 주소를 붙인다
export async function feedHtml(posts: Post[], site: URL): Promise<string[]> {
  const container = await AstroContainer.create();
  return Promise.all(
    posts.map(async post => {
      const { Content } = await render(post);
      const html = await container.renderToString(Content);
      return html.replace(/(<[^>]* (?:src|href)=")(?=\/(?!\/))/g, `$1${site.origin}`);
    }),
  );
}
