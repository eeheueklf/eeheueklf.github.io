const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { getItems } = require('../scripts/generate-recent-docs');

function makeDir(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'recent-'));
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), body);
  }
  return dir;
}

test('문서 slug 는 폴더 기준 상대 경로, / 로 시작하면 문서 루트 기준', () => {
  const dir = makeDir({
    'dev/260420.md': '---\nslug: feature-sliced-design\ntitle: 폴더\ndate: 2026-04-20\n---\n',
    'dev/260421.md': '---\nslug: /top\ntitle: 위\ndate: 2026-04-21\n---\n',
    'intro.md': '---\nslug: hello\ntitle: 안녕\ndate: 2026-01-01\n---\n',
  });
  const paths = Object.fromEntries(getItems(dir, 'docs').map(i => [i.title, i.path]));
  assert.deepEqual(paths, {
    폴더: '/docs/dev/feature-sliced-design',
    위: '/docs/top',
    안녕: '/docs/hello',
  });
});

test('블로그 slug 는 블로그 루트 기준이고, 설명이 있으면 함께 담는다', () => {
  const dir = makeDir({
    'sub/260818.md': '---\nslug: my-space-app\ntitle: MARS\ndescription: 플래너 앱\n---\n',
  });
  assert.deepEqual(getItems(dir, 'blog'), [
    { title: 'MARS', date: '2026-08-18', path: '/blog/my-space-app', description: '플래너 앱' },
  ]);
});

test('초안과 unlisted 글은 뺀다', () => {
  const dir = makeDir({
    'a.md': '---\ndraft: true\n---\n',
    'b.md': '---\nunlisted: true\n---\n',
    'c.md': '---\ntitle: 공개\ndate: 2026-01-01\n---\n',
  });
  assert.deepEqual(getItems(dir, 'docs').map(i => i.title), ['공개']);
});
