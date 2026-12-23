import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import { transformerMetaHighlight } from '@shikijs/transformers';
import remarkDirective from 'remark-directive';
import remarkAdmonitions from './src/lib/remark-admonitions.mjs';
import { writeFile } from 'node:fs/promises';
import { sanitizeLayout } from './src/lib/home-layout.mjs';

// 홈 편집 모드의 저장: 개발 서버(yarn dev)에만 있는 주소로, 받은 배치를 src/data/home-layout.json 에 쓴다.
// 빌드·배포된 사이트에는 없다. 다른 사이트가 로컬 개발 서버에 쓰지 못하게 같은 출처의 JSON 요청만 받는다.
const homeLayoutSaver = {
  name: 'home-layout-saver',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__home-layout', (req, res) => {
      const sameOrigin = req.headers.origin === `http://${req.headers.host}`;
      if (req.method !== 'POST' || !sameOrigin || !req.headers['content-type']?.startsWith('application/json')) {
        res.statusCode = 403;
        return res.end();
      }
      let body = '';
      req.on('data', chunk => {
        body += chunk;
        if (body.length > 10_000) req.destroy();
      });
      req.on('end', async () => {
        try {
          const layout = sanitizeLayout(JSON.parse(body));
          await writeFile(new URL('./src/data/home-layout.json', import.meta.url), `${JSON.stringify(layout, null, 2)}\n`);
          res.statusCode = 204;
        } catch {
          res.statusCode = 400;
        }
        res.end();
      });
    });
  },
};

// 옛 목록 주소(목록·보관함·태그, docs 목록)는 홈 서류철로.
const toHome = ['/blog', '/blog/archive', '/blog/tags', '/docs', '/docs/dev', '/docs/fe-roadmap', '/docs/framework', '/docs/js-deep-dive', '/docs/programmers'];

// 코드 블록은 거의 단색: 글자 #3e3e3e, 주석만 옅은 기울임 (Docusaurus 때 custom.css 의 .token 규칙과 같은 모양)
const codeTheme = {
  name: 'hiri-mono',
  type: 'light',
  colors: { 'editor.background': '#fcfcfc', 'editor.foreground': '#3e3e3e' },
  settings: [
    { settings: { foreground: '#3e3e3e' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#999999', fontStyle: 'italic' } },
  ],
};

export default defineConfig({
  site: 'https://eeheueklf.github.io',
  trailingSlash: 'never',
  outDir: 'build',
  build: { format: 'file' },
  integrations: [react()],
  vite: { plugins: [homeLayoutSaver] },
  // Astro 개발 도구 막대는 끈다: 그 Inspect 가 홈 서류철(섬) 전체에 보라 테두리를 씌워 편집 모드의 선택 표시와 헷갈린다
  devToolbar: { enabled: false },
  redirects: {
    ...Object.fromEntries(toHome.map(from => [from, '/'])),
  },
  markdown: {
    shikiConfig: { theme: codeTheme, langAlias: { TypeScript: 'typescript' }, transformers: [transformerMetaHighlight()] },
    // 따옴표를 둥근 따옴표로 바꾸지 않는다 (Docusaurus 때 본문과 같게)
    processor: unified({ smartypants: false, remarkPlugins: [remarkDirective, remarkAdmonitions] }),
  },
});
