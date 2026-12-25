# 히리로그

프론트엔드 개발 블로그 — https://eeheueklf.github.io

[Astro](https://astro.build/) 로 만든 정적 사이트. 글은 비공개 `blog-posts` 저장소에 있고 `content/` 에 체크아웃해서 빌드한다.

### 설치

```
$ yarn
```

Node 22.24 이상 (`.github/actions/setup` 과 같은 버전).

### 개발 서버

```
$ yarn dev
```

`draft: true` 글도 보인다.

글을 보다가 문단을 누르면 그 자리에서 고치고 `content/` 의 원본에 저장한다 (`Ctrl+Enter` 저장, `Esc` 취소). 사진·코드·표는 가리키면 왼쪽에 뜨는 '고치기' 를 누른다. 고치는 중에 캡처를 붙여넣으면 설명을 물어보고 `img/글이름-번호.webp` 로 넣는다. 이 컴퓨터의 개발 서버에서만 되고 배포에는 들어가지 않는다 (`src/dev/editor`).

글 위쪽의 시리즈 칸에서는 글머리의 `series` 를 고르거나 새로 적고, 비워서 뺀다. 초안도 된다.

주소 `/drafts` (홈 위쪽 '초안')는 초안마다 분량, 마지막으로 고친 때, 고칠 곳을 모아 보여 주는 초안 서랍이다. 개발 서버에만 있다.

### 글 검사

```
$ yarn check:posts          # 공개된 글 (초안은 깨진 사진만)
$ yarn check:posts noiton   # 주소나 제목에 noiton 이 들어간 글 (초안도)
$ yarn check:posts --all    # 초안까지 전부
```

빠진 글머리와 사진 설명, 깨진 사진과 블로그 안 링크, 지우지 않은 메모(주석, TODO, (작성중))를 줄 번호와 함께 알려 준다. 초안이라도 사진 파일이 없으면 배포가 실패하므로 깨진 사진은 늘 알려 준다. 다른 사이트로 가는 링크는 열어 보지 않는다.

### 빌드

```
$ yarn build     # build/ 에 정적 파일
$ yarn preview   # 빌드 결과를 로컬에서 보기
$ yarn typecheck # 타입 검사 (PR 마다 CI 에서도 돈다)
```

### 시리즈

글머리에 `series: 띵타운` 처럼 이름만 적으면 같은 이름의 글끼리 목록이 생기고, 이전·다음 글도 그 안에서 이어진다. 순서는 날짜순이고, 같은 날이면 `date: 2026-04-05T12:00:00Z` 처럼 시각을 적어 정한다.

### 배포

main 에 올라가면(직접 push 든 PR 이든) GitHub Actions 가 빌드해서 Pages 에 바로 배포한다 (Pages 설정의 Source 는 GitHub Actions). 글 저장소가 바뀌어도(`posts-updated`) 다시 배포한다.
