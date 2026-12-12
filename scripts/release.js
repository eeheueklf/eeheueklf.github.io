const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');

// 끝에 붙는 "🤖 Generated with [Claude Code](...)" 같은 서명 줄
const SIGNATURE = /^\W*Generated with \[?Claude Code\b/;

// main 커밋을 만든 PR 의 제목 "v1.2.3 한 줄 요약" 이 GitHub 릴리스 제목이, 본문이 릴리스 본문이 된다
function releaseNotes(version, pr) {
  const match = /^v(\d+\.\d+\.\d+) +(\S.*)$/.exec((pr?.title ?? '').trim());
  if (!match || match[1] !== version) return null;
  const title = match[0];
  const lines = (pr.body ?? '').split(/\r?\n/);
  while (lines.length && (lines.at(-1).trim() === '' || SIGNATURE.test(lines.at(-1)))) lines.pop();
  const body = lines.join('\n').trim();
  return { title, body: body || match[2].trim() };
}

// main 에 올라온 커밋(push)만 릴리스한다. 글 갱신·수동 배포는 이미 낸 버전을 다시 빌드할 뿐이다.
function checkRelease({ version, event, tagExists, pr }) {
  if (event !== 'push') return null;
  if (tagExists) {
    return `v${version} 은 이미 릴리스됨 — main 에 올리려면 package.json 버전을 올려야 합니다. RELEASING.md 를 보세요.`;
  }
  if (!pr) {
    return '이 커밋을 만든 PR 을 찾지 못함 — main 에는 PR 로만 올립니다. 배포를 멈춥니다. RELEASING.md 를 보세요.';
  }
  if (!releaseNotes(version, pr)) {
    return `PR #${pr.number} 제목 "${pr.title}" 이 "v${version} 한 줄 요약" 형식이 아님 — 배포를 멈춥니다. PR 제목을 고치고 워크플로를 다시 돌리세요.`;
  }
  return null;
}

// sha 를 병합 커밋으로 만든 PR (dev → main 릴리스 PR, main 으로 바로 간 고장 수정 PR)
function findReleasePr(repo, sha) {
  const prs = JSON.parse(execFileSync('gh', ['api', `repos/${repo}/commits/${sha}/pulls`], { encoding: 'utf8' }));
  const pr = prs.find(p => p.merged_at && p.merge_commit_sha === sha);
  return pr ? { number: pr.number, title: pr.title, body: pr.body } : null;
}

function readState(event) {
  const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const tagExists = execFileSync('git', ['tag', '--list', `v${version}`], { cwd: ROOT, encoding: 'utf8' }).trim() !== '';
  const pr = event === 'push' ? findReleasePr(process.env.GITHUB_REPOSITORY, process.env.GITHUB_SHA) : null;
  return { version, tagExists, pr };
}

if (require.main === module) {
  const command = process.argv[2];
  const event = process.env.GITHUB_EVENT_NAME;
  const state = readState(event);
  const error = checkRelease({ ...state, event });
  if (error) {
    console.error(error);
    process.exit(1);
  }
  const notes = event === 'push' ? releaseNotes(state.version, state.pr) : null;

  if (command === 'check') {
    console.log(notes ? `릴리스 확인: PR #${state.pr.number} → ${notes.title}` : `${event} — 릴리스 없이 다시 배포합니다.`);
  } else if (command === 'publish') {
    if (notes) {
      execFileSync('gh', ['release', 'create', `v${state.version}`, '--target', process.env.GITHUB_SHA, '--title', notes.title, '--notes', notes.body], { stdio: 'inherit' });
    } else {
      console.log(`${event} — 릴리스를 만들지 않습니다.`);
    }
  } else {
    console.error('사용법: node scripts/release.js check|publish');
    process.exit(1);
  }
}

module.exports = { releaseNotes, checkRelease, findReleasePr };
