const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');

// CHANGELOG.md 의 "## v1.2.3 한 줄 요약" 이 GitHub 릴리스 제목이, 요약과 그 아래 줄들이 본문이 된다
function releaseNotes(version, changelog) {
  const lines = (changelog ?? '').split(/\r?\n/);
  const head = `## v${version}`;
  const start = lines.findIndex(l => l === head || l.startsWith(`${head} `));
  if (start < 0) return null;
  const summary = lines[start].slice(head.length).trim();
  if (!summary) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex(l => l.startsWith('## '));
  const details = (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
  return { title: `v${version} ${summary}`, body: details ? `${summary}\n\n${details}` : summary };
}

// main 에 올라온 커밋(push)은 새 버전이어야 한다. 글 갱신·수동 배포는 이미 낸 버전을 다시 빌드할 뿐이다.
function checkRelease({ version, changelog, event, tagExists }) {
  if (!releaseNotes(version, changelog)) {
    return `CHANGELOG.md 에 "## v${version} 한 줄 요약" 이 없음 — 배포를 멈춥니다. RELEASING.md 를 보세요.`;
  }
  if (event === 'push' && tagExists) {
    return `v${version} 은 이미 릴리스됨 — main 에 올리려면 버전을 올리고 CHANGELOG 항목을 적어야 합니다.`;
  }
  return null;
}

function readState() {
  const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const file = path.join(ROOT, 'CHANGELOG.md');
  const changelog = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  const tagExists = execFileSync('git', ['tag', '--list', `v${version}`], { cwd: ROOT, encoding: 'utf8' }).trim() !== '';
  return { version, changelog, tagExists };
}

if (require.main === module) {
  const command = process.argv[2];
  const state = readState();
  const error = checkRelease({ ...state, event: process.env.GITHUB_EVENT_NAME });
  if (error) {
    console.error(error);
    process.exit(1);
  }
  const notes = releaseNotes(state.version, state.changelog);

  if (command === 'check') {
    console.log(`릴리스 설명 확인: ${notes.title}`);
  } else if (command === 'publish') {
    if (state.tagExists) {
      console.log(`v${state.version} 은 이미 릴리스됨 — 새로 만들지 않습니다.`);
    } else {
      execFileSync('gh', ['release', 'create', `v${state.version}`, '--target', process.env.GITHUB_SHA ?? 'main', '--title', notes.title, '--notes', notes.body], { stdio: 'inherit' });
    }
  } else {
    console.error('사용법: node scripts/release.js check|publish');
    process.exit(1);
  }
}

module.exports = { releaseNotes, checkRelease };
