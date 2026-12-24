// 글 목록에 쓰는 표시 형식. 브라우저에서 도는 홈 컴포넌트도 불러 쓰므로 astro:content 를 쓰는 posts.ts 와 나눠 둔다
export const pad = (n: number, length = 2) => String(n).padStart(length, '0');

export const formatDate = (date: Date) => `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;

// 글은 최신순이고 번호는 오래된 글부터 매긴다
export const fileNumber = (index: number, total: number) => `No.${pad(total - index, 3)}`;
