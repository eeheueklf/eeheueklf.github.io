// 읽으면서 바로 고치기: `yarn dev` 로 글을 보다가 문단을 누르면 그 자리에서 고치고 content/ 의 원본 파일에 저장한다.
// 개발 서버에서만 붙는다. 빌드에는 표식도 스크립트도 들어가지 않는다.
//   marks.mjs  본문 덩어리(문단·목록·코드…)마다 원본의 어디인지 적어 둔다
//   api.mjs    원본을 읽고 쓰고, 붙여넣은 사진을 webp 로 저장한다
//   frontmatter.mjs  글머리의 series 한 줄을 바꾼다
//   client.ts  화면. 시리즈 칸은 series.ts
import { fileURLToPath } from 'node:url';
import remarkMarks from './marks.mjs';
import editorApi from './api.mjs';

export default function editor() {
  let blog;
  return {
    name: 'editor',
    hooks: {
      'astro:config:setup': ({ command, config, injectScript }) => {
        if (command !== 'dev') return;
        blog = fileURLToPath(new URL('./content/blog/', config.root));
        config.markdown.processor.options.remarkPlugins.push(remarkMarks);
        injectScript('page', `import '/src/dev/editor/client.ts';`);
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use('/__editor', editorApi(blog));
      },
    },
  };
}
