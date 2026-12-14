import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import { transformerMetaHighlight } from '@shikijs/transformers';
import remarkDirective from 'remark-directive';
import remarkAdmonitions from './src/lib/remark-admonitions.mjs';

// 옛 목록 주소(목록·보관함·태그, docs 목록)는 홈 서류철로. 옛 docs 글 주소는 src/pages/docs/[...path].astro 가 맡는다.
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
  redirects: {
    ...Object.fromEntries(toHome.map(from => [from, '/'])),
    // 옮기거나 합친 글의 옛 주소
    '/blog/blog-docusaurus': '/blog/blog-new-day',
    '/blog/programmers': '/blog/programmers/retrospective',
  },
  markdown: {
    shikiConfig: { theme: codeTheme, langAlias: { TypeScript: 'typescript' }, transformers: [transformerMetaHighlight()] },
    // 따옴표를 둥근 따옴표로 바꾸지 않는다 (Docusaurus 때 본문과 같게)
    processor: unified({ smartypants: false, remarkPlugins: [remarkDirective, remarkAdmonitions] }),
  },
});
