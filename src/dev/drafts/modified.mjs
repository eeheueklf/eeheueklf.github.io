// 글마다 마지막으로 고친 때. 파일 시각은 저장소를 새로 받으면 모두 그날이 되므로 글 저장소의 커밋 기록에서 찾는다
import { execFile } from 'node:child_process';
import { stat } from 'node:fs/promises';
import { promisify } from 'node:util';

// 폴더 옮기기·draft 일괄 전환처럼 이보다 많은 글을 한꺼번에 바꾼 커밋은 글을 고친 것으로 치지 않는다
const BULK = 10;

const run = promisify(execFile);
const git = async (dir, ...args) => (await run('git', ['-C', dir, ...args], { maxBuffer: 64 * 1024 * 1024 })).stdout;

// -z 출력: \x01시각, 상태, 경로(이름을 바꿨으면 옛 경로, 새 경로), …
async function commits(dir) {
  const tokens = (await git(dir, 'log', '-M', '--name-status', '-z', '--format=%x01%at')).split('\0').map(token => token.trim()).filter(Boolean);
  const list = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i][0] === '\x01') {
      list.push({ time: Number(tokens[i].slice(1)) * 1000, changes: [] });
      continue;
    }
    const status = tokens[i][0];
    const from = tokens[++i];
    const to = status === 'R' || status === 'C' ? tokens[++i] : from;
    if (to.endsWith('.md')) list.at(-1).changes.push({ status, from, to });
  }
  return list;
}

/** dir 안의 글(files: dir 기준 경로)마다 고친 때(ms) */
export async function modifiedTimes(dir, files) {
  const times = new Map();
  try {
    const prefix = (await git(dir, 'rev-parse', '--show-prefix')).trim();
    // content/ 가 따로 받은 저장소가 아니면 블로그 저장소의 기록이 나온다. 그때는 글이 하나도 없다
    const names = new Map(files.map(file => [prefix + file, file])); // 그 커밋 때의 경로 → 지금 글

    // 아직 커밋하지 않은 글은 파일 시각으로
    const dirty = new Set((await git(dir, 'status', '--porcelain', '-z', '-uall')).split('\0').map(entry => entry.slice(3)));

    for (const { time, changes } of await commits(dir)) {
      for (const { status, from, to } of changes) {
        const file = names.get(to);
        if (!file) continue;
        if (!times.has(file) && !dirty.has(to) && (status === 'A' || changes.length <= BULK)) times.set(file, time);
        if (status === 'R') {
          names.delete(to);
          names.set(from, file);
        }
      }
    }
    for (const file of files) if (dirty.has(prefix + file)) times.delete(file);
  } catch {
    // git 이 없거나 저장소가 아니면 모두 파일 시각으로
  }
  await Promise.all(files.filter(file => !times.has(file)).map(async file => times.set(file, (await stat(`${dir}/${file}`)).mtimeMs)));
  return times;
}
