const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const DOCS_DIR = path.join(__dirname, '../content/docs');
const BLOG_DIR = path.join(__dirname, '../content/blog');

const DATA_DIR = path.join(__dirname, '../src/data');

// Docusaurus 규칙: 문서 slug 가 '/' 로 시작하지 않으면 그 문서가 있는 폴더 기준 상대 경로다.
// 블로그 slug 는 언제나 블로그 루트 기준이다.
function resolveSlug(baseRoute, relativePath, slug) {
  if (slug.startsWith('/')) return slug.slice(1);
  if (baseRoute !== 'docs') return slug;
  const folder = path.posix.dirname(relativePath);
  return folder === '.' ? slug : `${folder}/${slug}`;
}

function getItems(dir, baseRoute) {
  const fileList = [];

  function walk(currentDir) {
    const files = fs.readdirSync(currentDir);

    files.forEach(file => {
      const filePath = path.join(currentDir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        walk(filePath);
      } else if (file.endsWith('.md') || file.endsWith('.mdx')) {
        const content = fs.readFileSync(filePath, 'utf8');
        const { data } = matter(content);

        // 초안·비공개 글은 페이지가 없거나 숨겨져 있으니 목록에서 뺀다.
        if (data.draft || data.unlisted) return;

        const fileName = file.replace(/\.(md|mdx)$/, '');
        const dateMatchLong = fileName.match(/^(\d{4}-\d{2}-\d{2})$/);
        const dateMatchShort = fileName.match(/^(\d{2})(\d{2})(\d{2})$/);
        const parsedDate = dateMatchLong
          ? dateMatchLong[1]
          : dateMatchShort
          ? `20${dateMatchShort[1]}-${dateMatchShort[2]}-${dateMatchShort[3]}`
          : null;

        const finalTitle = data.title || fileName;
        const finalDate = data.date || parsedDate || stat.mtime;

        let relativePath = path.relative(dir, filePath)
          .replace(/\.(md|mdx)$/, '')
          .replace(/\\/g, '/');

        if (data.slug) {
          relativePath = resolveSlug(baseRoute, relativePath, String(data.slug));
        }

        const formattedDate = new Date(finalDate).toISOString().split('T')[0];

        fileList.push({
          title: finalTitle,
          date: formattedDate,
          path: `/${baseRoute}/${relativePath}`,
          // 홈 목록에 한 줄 설명으로 보인다. frontmatter 에 없으면 생략.
          ...(data.description ? { description: String(data.description) } : {}),
        });
      }
    });
  }

  walk(dir);
  return fileList;
}

function generateDocMeta(dir) {
  const metaMap = {};

  function walk(currentDir) {
    const files = fs.readdirSync(currentDir);
    files.forEach(file => {
      const filePath = path.join(currentDir, file);
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        walk(filePath);
      } else if (file.endsWith('.md') || file.endsWith('.mdx')) {
        const content = fs.readFileSync(filePath, 'utf8');
        const { data } = matter(content);
        const docId = path.relative(dir, filePath)
          .replace(/\.(md|mdx)$/, '')
          .replace(/\\/g, '/');
        metaMap[docId] = {
          tags: data.tags ?? [],
          // /docs 목록에 한 줄 설명으로 보인다. frontmatter 에 없으면 생략.
          ...(data.description ? { description: String(data.description) } : {}),
          // /docs 목록의 썸네일. static 기준 절대 경로(/img/...)나 외부 주소만 — 상대 경로는 이 JSON 으로 해석할 수 없다.
          ...(/^(\/|https?:\/\/)/.test(data.image ?? '') ? { image: String(data.image) } : {}),
          date: data.date ? new Date(data.date).toISOString().split('T')[0] : null,
        };
      }
    });
  }

  walk(dir);
  return metaMap;
}

function generate() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  const docs = getItems(DOCS_DIR, 'docs')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
  fs.writeFileSync(path.join(DATA_DIR, 'recent-docs.json'), JSON.stringify(docs, null, 2));

  const blogs = getItems(BLOG_DIR, 'blog')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
  fs.writeFileSync(path.join(DATA_DIR, 'recent-blogs.json'), JSON.stringify(blogs, null, 2));

  const docMeta = generateDocMeta(DOCS_DIR);
  fs.writeFileSync(path.join(DATA_DIR, 'doc-tags.json'), JSON.stringify(docMeta, null, 2));
}

if (require.main === module) generate();

module.exports = { getItems };