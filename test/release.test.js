const test = require('node:test');
const assert = require('node:assert/strict');
const { releaseNotes, checkRelease } = require('../scripts/release');

const pr = {
  number: 35,
  title: 'v1.10.0 이력서 v8, 프로젝트 카드',
  body: '- 이력서 v8 반영\r\n- 프로젝트 카드 정리\r\n\r\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\r\n',
};

test('릴리스 설명: PR 제목이 릴리스 제목, 서명 줄을 뺀 PR 본문이 릴리스 본문', () => {
  assert.deepEqual(releaseNotes('1.10.0', pr), {
    title: 'v1.10.0 이력서 v8, 프로젝트 카드',
    body: '- 이력서 v8 반영\n- 프로젝트 카드 정리',
  });
  // 본문이 비면 요약이 본문
  assert.deepEqual(releaseNotes('1.2.0', { title: 'v1.2.0 다크 모드', body: null }), { title: 'v1.2.0 다크 모드', body: '다크 모드' });
});

test('PR 제목이 "v버전 한 줄 요약" 이 아니거나 버전이 다르면 설명이 없다', () => {
  assert.equal(releaseNotes('1.1.0', { title: 'v1.1.0', body: '' }), null); // 요약 없음
  assert.equal(releaseNotes('1.1.0', { title: 'Merge dev into main', body: '' }), null);
  assert.equal(releaseNotes('1.1.0', { title: 'v1.10.0 다른 버전', body: '' }), null); // 1.10.0 을 1.1.0 으로 잘못 읽지 않는다
  assert.equal(releaseNotes('1.1.0', null), null); // PR 없음
});

test('main 푸시: 새 버전이고, PR 제목이 그 버전의 한 줄 요약이어야 한다', () => {
  assert.equal(checkRelease({ version: '1.10.0', event: 'push', tagExists: false, pr }), null);
  assert.match(checkRelease({ version: '1.10.0', event: 'push', tagExists: true, pr }), /이미 릴리스됨/);
  assert.match(checkRelease({ version: '1.10.0', event: 'push', tagExists: false, pr: null }), /PR 을 찾지 못함/);
  assert.match(checkRelease({ version: '1.11.0', event: 'push', tagExists: false, pr }), /형식이 아님/);
});

test('글 갱신·수동 배포는 PR 없이 낸 버전을 다시 빌드해도 된다', () => {
  assert.equal(checkRelease({ version: '1.10.0', event: 'repository_dispatch', tagExists: true, pr: null }), null);
  assert.equal(checkRelease({ version: '1.10.0', event: 'workflow_dispatch', tagExists: true, pr: null }), null);
});
