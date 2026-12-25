// yarn check:posts            공개된 글과, 배포를 멈추는 초안의 깨진 사진
// yarn check:posts noiton     주소나 제목에 noiton 이 들어간 글 (초안도)
// yarn check:posts --all      초안까지 전부
import { existsSync } from 'node:fs';
import { POSTS_DIR, checkPosts } from './check-posts.mjs';

if (!existsSync(POSTS_DIR)) {
  console.error(`${POSTS_DIR} 가 없어요. blog-posts 저장소를 content/ 에 받아 주세요.`);
  process.exit(2);
}

const args = process.argv.slice(2);
const all = args.includes('--all');
const words = args.filter(arg => !arg.startsWith('--')).map(word => word.normalize('NFC').toLowerCase());
const matches = post => words.some(word => `${post.id} ${post.title}`.normalize('NFC').toLowerCase().includes(word));

// 빌드는 초안의 사진까지 읽어서, 초안에 없는 사진이 있어도 배포가 실패한다
const blocking = post => ({ ...post, issues: post.issues.filter(issue => issue.kind === '깨진 사진') });

const checked = await checkPosts();
const posts = words.length
  ? checked.filter(matches)
  : all ? checked : checked.map(post => (post.draft ? blocking(post) : post)).filter(post => !post.draft || post.issues.length);
const found = posts.filter(post => post.issues.length);

for (const post of found) {
  console.log(`\n${post.title}${post.draft ? ' (초안)' : ''}`);
  // 경로:줄 이라 VS Code 터미널에서 누르면 그 줄이 열린다
  for (const { line, kind, message } of post.issues) console.log(`  ${post.path}:${line}  ${kind}  ${message}`);
}

const count = found.reduce((sum, post) => sum + post.issues.length, 0);
if (!posts.length) console.log('맞는 글이 없어요.');
else console.log(count ? `\n${posts.length}편 중 ${found.length}편에 고칠 곳이 ${count}군데 있어요.` : `${posts.length}편 모두 고칠 곳이 없어요.`);
process.exitCode = count || !posts.length ? 1 : 0;
