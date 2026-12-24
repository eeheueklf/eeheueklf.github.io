// 링크를 공유할 때 뜨는 대표 이미지(1200×630). 홈 서류철처럼 종이 한 장이 검은 표지에 꽂힌 모양으로 빌드할 때 그린다.
import { readFile } from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import subsetFont from 'subset-font';

export const OG_SIZE = { width: 1200, height: 630 };

// satori 는 woff2 를 못 읽어서 트루타입으로 푼다
const loadFont = async path => {
  const chars = Array.from({ length: 0xd7a3 - 0xac00 + 1 }, (_, i) => String.fromCodePoint(0xac00 + i)).join('');
  const rest = Array.from({ length: 0x3200 - 0x20 }, (_, i) => String.fromCodePoint(0x20 + i)).join('');
  return subsetFont(await readFile(path), rest + chars, { targetFormat: 'sfnt' });
};

let fonts;
const getFonts = () =>
  (fonts ??= Promise.all([
    loadFont('fonts/A2Z-7Bold.woff2').then(data => ({ name: 'A2z', data })),
    loadFont('node_modules/galmuri/dist/Galmuri11.woff2').then(data => ({ name: 'Galmuri', data })),
  ]));

// 두 폰트에 이모지가 없어서 네모로 나온다
const withoutEmoji = text =>
  text.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d\ufe0f\u20e3]/gu, '').replace(/\s+/g, ' ').trim();

const box = (style, ...children) => ({
  type: 'div',
  props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children },
});

const BORDER = '1px solid rgba(0,0,0,.14)';
const LINE_HEIGHT = 1.3;
const PAPER = '#fafbfb';

/**
 * meta 는 종이 위 작은 글자 (날짜·읽는 시간)
 * @param {{ title: string, meta: string, tab?: { name: string, number?: string } }} card
 */
export async function drawCard({ title, meta, tab }) {
  const text = withoutEmoji(title);
  const size = text.length > 24 ? 64 : 80; // 세 줄까지 들어간다
  const card = box(
    { ...OG_SIZE, position: 'relative', flexDirection: 'column', padding: '64px 72px 0', background: 'linear-gradient(165deg,#f0efed 0%,#e4e3e0 55%,#d6d4d0 100%)', fontFamily: 'Galmuri', color: '#191f28' },
    tab && box(
      { alignSelf: 'flex-start', alignItems: 'center', height: 56, padding: '0 26px', marginBottom: -1, border: BORDER, borderBottom: 'none', borderRadius: '16px 16px 0 0', background: PAPER, fontSize: 24 },
      box({ width: 16, height: 16, marginRight: 14, borderRadius: 8, border: '1px solid rgba(0,0,0,.25)', background: '#8cff3c' }),
      tab.name,
      tab.number && box({ marginLeft: 20, color: '#666' }, tab.number),
    ),
    box(
      { flexDirection: 'column', height: 480, padding: '44px 52px', border: BORDER, borderRadius: tab ? '0 24px 0 0' : 24, background: PAPER },
      box({ fontSize: 24, color: '#666' }, meta),
      box(
        { flexWrap: 'wrap', columnGap: size * 0.24, marginTop: 28, maxHeight: size * LINE_HEIGHT * 3, overflow: 'hidden', fontFamily: 'A2z, Galmuri', fontSize: size, lineHeight: LINE_HEIGHT, letterSpacing: '-.02em' },
        // satori 의 keep-all 은 괄호·쌍점 앞뒤에서 줄을 바꿔서, 단어마다 상자로 나눠 띄어쓰기에서만 바꾼다
        ...text.split(' ').map(word => box({ whiteSpace: 'nowrap' }, word)),
      ),
    ),
    box(
      { position: 'absolute', left: 36, right: 36, bottom: 0, height: 128, alignItems: 'center', justifyContent: 'space-between', padding: '0 52px', borderRadius: '28px 28px 0 0', background: 'linear-gradient(160deg,#222221,#151515 60%)', color: '#fff', fontSize: 36 },
      '히리로그',
      box({ fontSize: 24, color: '#c4c4c0' }, 'eeheueklf.github.io'),
    ),
  );
  const svg = await satori(card, {
    ...OG_SIZE,
    fonts: (await getFonts()).map(font => ({ ...font, weight: 400, style: 'normal' })),
  });
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}
