const test = require('node:test');
const assert = require('node:assert/strict');
const { releaseNotes, checkRelease } = require('../scripts/release');

const log = '# 바뀐 내용\r\n\r\n## v1.10.0 이력서 v8, 프로젝트 카드\r\n\r\n- 이력서 v8 반영\r\n- 프로젝트 카드 정리\r\n\r\n## v1.2.0 다크 모드\r\n\r\n## v1.1.0\r\n- 요약 없음\r\n';

test('릴리스 설명: CHANGELOG 의 버전 제목 줄이 제목, 요약과 목록이 본문', () => {
  assert.deepEqual(releaseNotes('1.10.0', log), {
    title: 'v1.10.0 이력서 v8, 프로젝트 카드',
    body: '이력서 v8, 프로젝트 카드\n\n- 이력서 v8 반영\n- 프로젝트 카드 정리',
  });
  assert.deepEqual(releaseNotes('1.2.0', log), { title: 'v1.2.0 다크 모드', body: '다크 모드' });
  assert.equal(releaseNotes('1.1.0', log), null); // 제목에 요약이 없음
  assert.equal(releaseNotes('1.1', log), null); // 1.10.0·1.1.0 을 1.1 로 잘못 읽지 않는다
  assert.equal(releaseNotes('1.3.0', null), null); // CHANGELOG.md 없음
});

test('요약이 없으면 빌드 전에 멈춘다', () => {
  assert.match(checkRelease({ version: '1.1.0', changelog: log, event: 'push', tagExists: false }), /한 줄 요약/);
  assert.match(checkRelease({ version: '1.3.0', changelog: null, event: 'workflow_dispatch', tagExists: false }), /한 줄 요약/);
  assert.equal(checkRelease({ version: '1.10.0', changelog: log, event: 'push', tagExists: false }), null);
});

test('main 푸시는 새 버전이어야 하고, 글 갱신·수동 배포는 낸 버전을 다시 빌드해도 된다', () => {
  assert.match(checkRelease({ version: '1.10.0', changelog: log, event: 'push', tagExists: true }), /이미 릴리스됨/);
  assert.equal(checkRelease({ version: '1.10.0', changelog: log, event: 'repository_dispatch', tagExists: true }), null);
  assert.equal(checkRelease({ version: '1.10.0', changelog: log, event: 'workflow_dispatch', tagExists: true }), null);
});
