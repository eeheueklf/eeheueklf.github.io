import { isDeepStrictEqual } from 'node:util';
import { parseFrontmatter } from '@astrojs/markdown-remark';

const LINE = /^series:.*(?:\r?\n|$)/m;

/** 글머리의 series 한 줄만 바꾼다. 이름이 비면 뺀다. 다른 값까지 달라질 것 같으면 null */
export function setSeries(source, name) {
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  // 숫자·따옴표·콜론처럼 YAML 이 다르게 읽을 이름만 따옴표로 감싼다
  const line = [name, JSON.stringify(name)]
    .map(value => `series: ${value}${eol}`)
    .find(text => read(`---\n${text}---\n`)?.series === name);
  const before = read(source);
  if (!before || (name && !line)) return null;

  const { rawFrontmatter: raw } = parseFrontmatter(source);
  let result;
  if (!raw) {
    result = name ? `---${eol}${line}---${eol}${eol}${source.replace(/^\uFEFF/, '')}` : source;
  } else {
    const start = source.indexOf(raw);
    const next = LINE.test(raw) ? raw.replace(LINE, () => (name ? line : ''))
      // 다른 글들처럼 날짜 바로 아래에. 날짜가 없으면 맨 끝에
      : !name ? raw
      : /^date:.*\n/m.test(raw) ? raw.replace(/^date:.*\n/m, date => date + line)
      : raw + line;
    result = source.slice(0, start) + next + source.slice(start + raw.length);
  }

  const { series, ...rest } = read(result) ?? {};
  const { series: _, ...original } = before;
  return (series ?? '') === name && isDeepStrictEqual(rest, original) ? result : null;
}

function read(source) {
  try {
    return parseFrontmatter(source).frontmatter;
  } catch {
    return null;
  }
}
