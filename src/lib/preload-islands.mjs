// 바로 붙는 섬(client:load)의 JS 를 HTML 을 받자마자 내려받게 한다.
// 그냥 두면 CSS 를 다 받은 뒤 섬 → 섬이 불러오는 파일 순서로 두 번 더 기다린다. 빌드된 파일 이름이 있어야 해서 빌드가 끝난 HTML 에 넣는다.
import { glob, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ISLAND = /<astro-island\b[^>]*\sclient="load"[^>]*>/g;
const SCRIPT_URL = /\s(?:component|renderer)-url="([^"]+)"/g;
// 압축된 모듈의 정적 import 만 (필요할 때만 받는 import() 는 뺀다)
const STATIC_IMPORT = /\b(?:from|import)\s*["']([^"']+\.js)["']/g;

export default function preloadIslands() {
  return {
    name: 'preload-islands',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const imports = new Map();
        const importsOf = async url => {
          if (!imports.has(url)) {
            const code = await readFile(new URL(`.${url}`, dir), 'utf8');
            imports.set(url, [...code.matchAll(STATIC_IMPORT)].map(([, path]) => new URL(path, `http://x${url}`).pathname));
          }
          return imports.get(url);
        };

        for await (const file of glob('**/*.html', { cwd: root })) {
          const path = join(root, file);
          const html = await readFile(path, 'utf8');
          const urls = new Set([...html.matchAll(ISLAND)].flatMap(([tag]) => [...tag.matchAll(SCRIPT_URL)].map(([, url]) => url)));
          if (urls.size === 0) continue;
          // Set 은 도는 중에 더한 것까지 돈다
          for (const url of urls) for (const next of await importsOf(url)) urls.add(next);
          const links = [...urls].map(url => `<link rel="modulepreload" href="${url}">`).join('');
          await writeFile(path, html.replace('</head>', () => `${links}</head>`));
        }
      },
    },
  };
}
