// 글 검사: 올리기 전에 고칠 곳(글머리, 사진 설명, 깨진 사진, 깨진 링크, 남은 메모)을 줄 번호와 함께 찾는다.
// 초안 서랍(drafts.astro)과 `yarn check:posts`(cli.mjs)가 같이 쓴다
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import GithubSlugger from 'github-slugger';
import { toString } from 'mdast-util-to-string';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

export const POSTS_DIR = 'content/blog';
const SITE = 'https://eeheueklf.github.io';

const markdown = unified().use(remarkParse).use(remarkGfm);

const slashed = file => file.replaceAll('\\', '/');

// 디스크에 있는 이름 그대로 모은다. Windows 는 Photo.webp 와 photo.webp 를 같다고 하지만 배포하는 리눅스는 아니다
async function filesIn(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return new Set(entries.filter(entry => !entry.isDirectory()).map(entry => slashed(path.relative(dir, path.join(entry.parentPath, entry.name)))));
}

// 글이 아닌 쪽의 주소: src/pages 의 고정 쪽과 public 의 파일
async function siteUrls() {
  const [pages, assets] = await Promise.all([filesIn('src/pages'), filesIn('public')]);
  const urls = [...pages].filter(file => !file.includes('[')).map(file => `/${file.replace(/\.(astro|ts)$/, '').replace(/(^|\/)index$/, '')}`);
  return new Set([...urls, ...[...assets].map(file => `/${file}`)]);
}

const decode = text => {
  try { return decodeURIComponent(text); } catch { return text; }
};

const attribute = (tag, name) => {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match && (match[1] ?? match[2] ?? match[3]);
};

const clip = text => {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > 80 ? `${line.slice(0, 80)}…` : line;
};

const COMMENT = /<!--([\s\S]*?)-->/g;
// 'TODO: …' 나 줄에 TODO 만 적은 것, 괄호로 묶은 (작성중)·(추가 예정). 'TODO 앱' 같은 본문은 두고, 주석은 내용과 상관없이 모두 메모로 본다
const MEMO = /^[ \t]*(?:TODO|FIXME|TBD)[ \t]*$|\b(?:TODO|FIXME|TBD)\s*:.*|[([]\s*(?:작성|추가|수정|정리|보충)\s*(?:중|예정|필요)\s*[)\]]/gm;

// 글 하나를 읽어 둔다. 링크는 다른 글의 제목·소제목까지 알아야 검사할 수 있어서 읽기와 검사를 나눈다
async function readPost(file) {
  const source = await readFile(path.join(POSTS_DIR, file), 'utf8');
  // 글머리를 빈 줄로 바꿔서 줄 번호를 원본과 맞춘다
  const { frontmatter, content } = parseFrontmatter(source, { frontmatter: 'empty-with-lines' });
  const tree = markdown.parse(content);

  const anchors = new Set();
  const slugger = new GithubSlugger();
  visit(tree, node => {
    if (node.type === 'heading') anchors.add(slugger.slug(toString(node, { includeHtml: false })));
    if (node.type === 'html') for (const [tag] of node.value.matchAll(/<[a-z][^>]*>/gi)) anchors.add(attribute(tag, 'id'));
  });

  return { id: file.replace(/\.md$/, ''), file, frontmatter, content, tree, anchors };
}

function checkPost(post, { posts, files, urls }) {
  const issues = [];
  const report = (line, kind, message) => issues.push({ line, kind, message });

  function checkAlt(line, alt, url) {
    if (!url) return; // 사진 주소가 없다고 checkImage 가 알린다
    const text = alt?.trim();
    if (!text) report(line, '사진 설명', `설명이 비어 있어요: ${url}`);
    else if (/^(alt( text)?|image( ?\d+)?|이미지|사진)$/i.test(text)) report(line, '사진 설명', `설명이 '${text}' 그대로예요: ${url}`);
  }

  function checkImage(line, url) {
    if (!url) return report(line, '깨진 사진', '사진 주소가 비어 있어요');
    if (/^([a-z][a-z\d+.-]*:|\/\/)/i.test(url)) return;
    const clean = decode(url.replace(/[?#].*$/, ''));
    const found = clean.startsWith('/') ? urls.has(clean) : files.has(path.posix.join(path.posix.dirname(post.file), clean));
    if (!found) report(line, '깨진 사진', `파일이 없어요: ${url}`);
  }

  function checkLink(line, url) {
    if (!url) return report(line, '깨진 링크', '링크 주소가 비어 있어요');
    const target = URL.parse(url, `${SITE}/blog/${post.id}`);
    if (!target) return report(line, '깨진 링크', `주소가 잘못됐어요: ${url}`);
    if (target.origin !== SITE) return;
    const pathname = decode(target.pathname);
    const linked = pathname.startsWith('/blog/') && posts.get(pathname.slice('/blog/'.length));
    if (!linked) {
      if (urls.has(pathname)) return;
      // 옛 /docs/… 주소처럼 폴더만 바뀐 글이면 지금 주소를 알려 준다
      const name = path.posix.basename(pathname);
      const moved = [...posts.keys()].find(id => path.posix.basename(id) === name);
      report(line, '깨진 링크', `없는 주소예요: ${decode(url)}${moved ? ` (지금은 /blog/${moved})` : ''}`);
      return;
    }
    const hash = decode(target.hash.slice(1));
    if (linked !== post && linked.frontmatter.draft) report(line, '깨진 링크', `아직 초안인 글이라 배포하면 안 열려요: ${decode(url)}`);
    else if (hash && !linked.anchors.has(hash)) report(line, '깨진 링크', `그 소제목이 없어요: ${decode(url)}`);
  }

  function checkMemo(line, text) {
    for (const match of text.matchAll(MEMO)) report(line + newlines(text.slice(0, match.index)), '남은 메모', clip(match[0]));
  }

  function checkHtml(line, html) {
    for (const match of html.matchAll(COMMENT)) report(line + newlines(html.slice(0, match.index)), '남은 메모', clip(match[1]) || '빈 주석');
    // 주석 안은 메모로 이미 알렸으니 줄만 남기고 비운다
    const visible = html.replace(COMMENT, comment => comment.replace(/[^\n]/g, ' '));
    for (const match of visible.matchAll(/<(img|a)\s[^>]*>/gi)) {
      const at = line + newlines(visible.slice(0, match.index));
      const [tag, name] = match;
      if (name.toLowerCase() === 'a') {
        const href = attribute(tag, 'href');
        if (href !== null) checkLink(at, href);
        continue;
      }
      const src = attribute(tag, 'src') ?? '';
      checkAlt(at, attribute(tag, 'alt'), src);
      // 태그로 적은 상대 주소는 Astro 가 사진 주소로 바꿔 주지 않아서, 파일이 있어도 안 나온다
      if (/^(?!\/|[a-z][a-z\d+.-]*:)./i.test(src)) report(at, '깨진 사진', `<img> 태그에는 상대 주소를 못 써요. ![설명](${src}) 로 적어 주세요`);
      else checkImage(at, src);
    }
  }

  if (!post.frontmatter.title) report(1, '글머리', '제목(title)이 없어요');
  if (!post.frontmatter.date) report(1, '글머리', '날짜(date)가 없어요');

  visit(post.tree, node => {
    const { line, offset } = node.position.start;
    if (node.type === 'image') {
      checkAlt(line, node.alt, node.url);
      checkImage(line, node.url);
    } else if (node.type === 'imageReference') checkAlt(line, node.alt, node.identifier);
    else if (node.type === 'definition') (/\.(webp|png|jpe?g|gif|svg|avif)$/i.test(node.url) ? checkImage : checkLink)(line, node.url);
    else if (node.type === 'link') checkLink(line, node.url);
    else if (node.type === 'html') checkHtml(line, node.value);
    else if (node.type === 'text') checkMemo(line, node.value);
    // <details> 안에서 네 칸 들여 쓴 글은 코드로 읽힌다. ``` 로 연 진짜 코드의 TODO 는 예제라 넘어간다
    else if (node.type === 'code' && !/^[`~]{3}/.test(post.content.slice(offset))) checkMemo(line, node.value);
  });

  return issues.sort((a, b) => a.line - b.line);
}

const newlines = text => text.split('\n').length - 1;

// 태그·공백을 뺀 본문 글자 수 (src/lib/posts.ts 의 readingMinutes 와 같은 기준)
const textLength = post => toString(post.tree, { includeHtml: false, includeImageAlt: false }).replace(/\s+/g, '').length;

/** 글마다 { id, title, draft, path, length, issues: [{ line, kind, message }] }. 주소순 */
export async function checkPosts() {
  const [files, urls] = await Promise.all([filesIn(POSTS_DIR), siteUrls()]);
  const read = await Promise.all([...files].filter(file => file.endsWith('.md')).sort().map(readPost));
  const posts = new Map(read.map(post => [post.id, post]));
  return read.map(post => ({
    id: post.id,
    title: post.frontmatter.title ?? post.id,
    draft: post.frontmatter.draft === true,
    path: `${POSTS_DIR}/${post.file}`,
    length: textLength(post),
    issues: checkPost(post, { posts, files, urls }),
  }));
}
