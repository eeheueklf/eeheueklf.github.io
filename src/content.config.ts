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
    // 검색 결과·링크 공유에 뜨는 설명. 없으면 본문 첫머리를 쓴다
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    // 같은 이름을 적은 글끼리 시리즈가 된다 (src/lib/posts.ts 의 seriesOf)
    series: z.string().optional(),
    status: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
