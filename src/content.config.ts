import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 글은 비공개 blog-posts 저장소를 content/ 에 체크아웃한 것 (gitignore).
// 주소: frontmatter slug, 없으면 폴더/파일명 그대로 (Docusaurus 블로그 규칙. 기본 규칙은 소문자로 바꿔서 주소가 달라진다)
const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './content/blog',
    generateId: ({ entry, data }) => String(data.slug ?? entry.replace(/\.md$/, '')).replace(/^\/+/, ''),
  }),
  // draft 초안은 제목·날짜가 없을 수 있다 (빌드에서는 src/lib/posts.ts 가 뺀다)
  schema: z.object({
    title: z.string().optional(),
    date: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    status: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
