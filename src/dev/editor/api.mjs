import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import sharp from 'sharp';
import { fingerprint } from './marks.mjs';
import { setSeries } from './frontmatter.mjs';

const MAX_BYTES = 40 * 1024 * 1024;
const MAX_WIDTH = 2400;

class Refusal extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// 파일을 고치는 주소라, 이 컴퓨터에서 연 블로그 화면만 쓸 수 있게 한다.
// 다른 사이트가 몰래 부르는 것은 Origin 과 직접 붙인 헤더로, `--host` 로 열었을 때 같은 공유기의 다른 기기는 접속 주소로 막는다
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
const LOCAL_ADDRESS = /^(::1|(::ffff:)?127\.\d+\.\d+\.\d+)$/;

function guard(req) {
  const { host = '', origin } = req.headers;
  const local = LOCAL_ADDRESS.test(req.socket.remoteAddress ?? '') && LOCAL_HOST.test(host);
  const sameSite = !origin || origin === `http://${host}` || origin === `https://${host}`;
  if (!local || !sameSite || req.headers['x-editor'] !== '1') throw new Refusal(403, '이 컴퓨터에서 연 블로그에서만 고칠 수 있어요');
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Refusal(413, '파일이 너무 커요 (40MB 까지)');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/** Astro 가 entry.body 를 만드는 방법 그대로 본문이 파일의 몇 번째 글자에서 시작하는지 */
function bodyStart(source) {
  const { content } = parseFrontmatter(source, { frontmatter: 'empty-with-spaces' });
  return content.length - content.trimStart().length;
}

const toLf = text => text.replace(/\r\n/g, '\n');

export default function editorApi(blog) {
  // 이번에 켠 서버가 만든 사진. 고치기를 취소했을 때 이것만 지울 수 있다
  const added = new Set();

  function postFile(id) {
    const file = resolve(blog, `${id}.md`);
    if (!id || !file.startsWith(resolve(blog) + sep) || !existsSync(file)) throw new Refusal(404, '글 파일을 찾지 못했어요');
    return file;
  }

  /** 표식이 가리키는 원본 조각. 그사이 원본이 바뀌었으면 거절한다 */
  function locate(file, mark) {
    const source = readFileSync(file, 'utf8');
    const offset = bodyStart(source);
    const start = offset + Number(mark.start);
    const end = offset + Number(mark.end);
    const text = source.slice(start, end);
    if (!(start < end) || fingerprint(text) !== mark.hash) throw new Refusal(409, '원본이 밖에서 바뀌었어요');
    return { source, start, end, text };
  }

  function save({ post, mark, text }) {
    const file = postFile(post);
    if (typeof text !== 'string') throw new Refusal(400, '내용이 없어요');
    const place = mark ? locate(file, mark) : { source: readFileSync(file, 'utf8') };
    const { source } = place;
    const eol = source.includes('\r\n') ? '\r\n' : '\n';
    const next = toLf(text).replace(/^(?:[ \t]*\n)+/, '').trimEnd().replaceAll('\n', eol);
    let result;
    if (!mark) {
      if (!next) return {};
      result = source.trimEnd() + eol + eol + next + eol;
    } else if (next) {
      result = source.slice(0, place.start) + next + source.slice(place.end);
    } else {
      // 다 지우면 덩어리를 뺀다. 뒤따르는 빈 줄도 함께 빼서 빈 줄이 겹치지 않게 한다
      result = source.slice(0, place.start) + source.slice(place.end).replace(/^(?:[ \t]*\r?\n)+/, '');
    }
    writeFileSync(file, result);
    return {};
  }

  /** 글과 같은 폴더의 img/글이름-번호.webp */
  async function addImage(post, data) {
    const file = postFile(post);
    let webp;
    try {
      const { pages = 1 } = await sharp(data).metadata();
      const image = pages > 1 ? sharp(data, { animated: true }) : sharp(data).rotate();
      webp = await image.resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 85, smartSubsample: true }).toBuffer();
    } catch {
      throw new Refusal(415, '읽을 수 없는 사진이에요');
    }
    const folder = join(dirname(file), 'img');
    const name = basename(file, '.md');
    mkdirSync(folder, { recursive: true });
    const taken = readdirSync(folder)
      .filter(other => other.toLowerCase().startsWith(`${name.toLowerCase()}-`))
      .map(other => Number(/^(\d+)\.\w+$/.exec(other.slice(name.length + 1))?.[1] ?? 0));
    const path = join(folder, `${name}-${Math.max(0, ...taken) + 1}.webp`);
    writeFileSync(path, webp, { flag: 'wx' });
    added.add(path);
    return { path: `img/${basename(path)}` };
  }

  function removeImage(post, image) {
    const path = resolve(dirname(postFile(post)), image);
    if (!added.delete(path)) throw new Refusal(404, '이번에 넣은 사진이 아니에요');
    rmSync(path, { force: true });
    return {};
  }

  /** 이 글의 시리즈와, 다른 글들이 쓰는 시리즈 이름·편수 (초안도 센다) */
  function listSeries(post) {
    const own = postFile(post);
    const seriesOf = file => {
      try {
        return parseFrontmatter(readFileSync(file, 'utf8')).frontmatter.series;
      } catch {
        return undefined; // 글머리를 읽을 수 없는 글은 건너뛴다
      }
    };
    const others = new Map();
    for (const entry of readdirSync(blog, { recursive: true })) {
      const file = resolve(blog, entry);
      if (!file.endsWith('.md') || file === own) continue;
      const name = seriesOf(file);
      if (name) others.set(String(name), (others.get(String(name)) ?? 0) + 1);
    }
    const names = [...others].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ko'));
    return { current: String(seriesOf(own) ?? ''), names };
  }

  function saveSeries({ post, name }) {
    const file = postFile(post);
    const result = typeof name === 'string' && setSeries(readFileSync(file, 'utf8'), name.replace(/\s+/g, ' ').trim());
    if (!result) throw new Refusal(422, '글머리 모양이 특이해서 고치지 못했어요. 원본 파일에서 고쳐 주세요');
    writeFileSync(file, result);
    return {};
  }

  async function answer(req) {
    guard(req);
    const url = new URL(req.url, 'http://localhost');
    const query = Object.fromEntries(url.searchParams);
    switch (`${req.method} ${url.pathname}`) {
      case 'GET /block':
        return { text: toLf(locate(postFile(query.post), query).text) };
      case 'POST /block':
        return save(JSON.parse((await readBody(req)).toString('utf8')));
      case 'GET /series':
        return listSeries(query.post);
      case 'POST /series':
        return saveSeries(JSON.parse((await readBody(req)).toString('utf8')));
      case 'POST /image':
        return addImage(query.post, await readBody(req));
      case 'DELETE /image':
        return removeImage(query.post, query.path);
      default:
        throw new Refusal(404, '없는 주소예요');
    }
  }

  return async (req, res) => {
    let status = 200;
    let body;
    try {
      body = await answer(req);
    } catch (error) {
      status = error instanceof Refusal ? error.status : 500;
      body = { message: error.message };
      if (status === 500) console.error('[editor]', error);
    }
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };
}
