// 폰트에서 이 사이트가 쓰는 글자만 남긴다. 한글 폰트는 굵기 하나가 수백 KB라 통째로 받으면 홈이 4.8MB 가 된다.
// 원본(fonts/, galmuri 패키지) → src/generated/fonts/*.woff2 + fonts.css (gitignore). src/styles/fonts.css 가 불러온다.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { glob, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

const OUT = 'src/generated/fonts';

// common: 소스에 없는 글자도 나올 수 있는 곳(홈 검색창, about 의 띵타운·MARS 소식)에 쓰는 폰트.
//   'merge' 는 상용 한글 2,350자를 한 파일에 같이 넣고, 'fallback' 은 따로 두어 그런 글자가 나올 때만 받게 한다.
const FONTS = [
  { file: 'pretendard', family: 'Pretendard', weight: '45 920', source: 'fonts/PretendardVariable.woff2', common: 'fallback' },
  { file: 'galmuri11', family: 'Galmuri', weight: '400', source: 'node_modules/galmuri/dist/Galmuri11.woff2', common: 'merge' },
  { file: 'galmuri11-bold', family: 'Galmuri', weight: '700', source: 'node_modules/galmuri/dist/Galmuri11-Bold.woff2' },
  { file: 'a2z-bold', family: 'A2z', weight: '400', source: 'fonts/A2Z-7Bold.woff2' },
];

const HANGUL = 'U+ac00-d7a3';
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCodePoint(32 + i));

// KS X 1001 의 한글 2,350자와 기호
function commonChars() {
  const decoder = new TextDecoder('euc-kr');
  const chars = [];
  for (let row = 0xa1; row <= 0xc8; row++) {
    for (let cell = 0xa1; cell <= 0xfe; cell++) {
      const char = decoder.decode(Uint8Array.of(row, cell));
      if (!char.includes('\ufffd')) chars.push(char);
    }
  }
  return chars;
}

async function usedChars() {
  const chars = new Set(ASCII);
  for await (const file of glob(['content/**/*.md', 'src/**/*.{astro,js,jsx,ts,mjs}'])) {
    for (const char of (await readFile(file, 'utf8')).normalize('NFC')) if (char >= ' ') chars.add(char);
  }
  return [...chars].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
}

function unicodeRange(chars) {
  const ranges = [];
  for (const code of chars.map(char => char.codePointAt(0))) {
    const last = ranges.at(-1);
    if (last?.[1] === code - 1) last[1] = code;
    else ranges.push([code, code]);
  }
  return ranges.map(([from, to]) => `U+${from.toString(16)}${to > from ? `-${to.toString(16)}` : ''}`).join(',');
}

const face = ({ family, weight }, file, range) =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url('./${file}.woff2') format('woff2')${range ? `;unicode-range:${range}` : ''}}`;

export async function generateFonts() {
  const used = await usedChars();
  const sources = await Promise.all(FONTS.map(font => readFile(font.source)));

  // 글자·원본·이 파일이 그대로면 다시 만들지 않는다 (개발 서버를 켤 때마다 기다리지 않게)
  const hash = createHash('sha256').update(used.join('')).update(await readFile(new URL(import.meta.url)));
  sources.forEach(source => hash.update(source));
  const stamp = `/* ${hash.digest('hex')} */`;
  const cssPath = `${OUT}/fonts.css`;
  if (existsSync(cssPath) && (await readFile(cssPath, 'utf8')).startsWith(stamp)) return;

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const common = commonChars();
  const css = [stamp];
  const write = async (source, file, chars) =>
    writeFile(`${OUT}/${file}.woff2`, await subsetFont(source, chars.join(''), { targetFormat: 'woff2' }));

  for (const [i, font] of FONTS.entries()) {
    if (font.common === 'fallback') {
      // 같은 이름이면 나중에 적은 쪽이 먼저라, 아래 파일에 없는 한글만 여기로 온다.
      // 한글로 좁히지 않으면 이모지처럼 폰트에 없는 글자를 찾느라 쪽마다 이 파일까지 받는다
      await write(sources[i], `${font.file}-common`, common.filter(char => char >= '가' && char <= '힣' && !used.includes(char)));
      css.push(face(font, `${font.file}-common`, HANGUL));
    }
    await write(sources[i], font.file, font.common === 'merge' ? [...new Set([...used, ...common])] : used);
    css.push(face(font, font.file, font.common === 'fallback' && unicodeRange(used)));
  }
  await writeFile(cssPath, `${css.join('\n')}\n`);
}

export default function subsetFonts() {
  return {
    name: 'subset-fonts',
    hooks: { 'astro:config:setup': generateFonts },
  };
}
