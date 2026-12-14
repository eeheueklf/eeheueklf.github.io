import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 글은 비공개 blog-posts 저장소를 content/ 에 체크아웃한 것 (gitignore).
// 주소: 폴더/파일명 그대로 (기본 규칙은 소문자로 바꾸고 slug 를 따라서 쓰지 않는다). 폴더가 곧 카테고리 (src/data/categories.js)
const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './content/blog',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  // draft 초안은 제목·날짜가 없을 수 있다 (빌드에서는 src/lib/posts.ts 가 뺀다)
  schema: z.object({
    title: z.string().optional(),
    date: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    status: z.string().optional(),
    draft: z.boolean().default(false),
    // 옮기기 전 주소 (/blog/ 뒤 부분). /blog/<옛 주소>, /docs/<옛 주소> 가 이 글로 넘어온다
    redirect_from: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
