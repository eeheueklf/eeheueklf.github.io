import { createHash } from 'node:crypto';

/** 화면을 띄운 뒤 원본이 바뀌었는지 알아보는 짧은 지문 */
export const fingerprint = text => createHash('sha1').update(text).digest('hex').slice(0, 10);

// 본문 덩어리마다 바로 앞에 <!--src:시작:끝:지문--> 을 둔다. 자리는 글머리를 뺀 본문(entry.body) 기준이다.
// 속성 대신 주석을 쓰면 코드 블록과 글에 직접 쓴 HTML 에도 똑같이 붙고 모양에 영향이 없다
export default function remarkMarks() {
  return (tree, file) => {
    const source = String(file);
    tree.children = tree.children.flatMap(node => {
      const start = node.position?.start.offset;
      const end = node.position?.end.offset;
      if (start === undefined || end === undefined) return [node];
      return [{ type: 'html', value: `<!--src:${start}:${end}:${fingerprint(source.slice(start, end))}-->` }, node];
    });
  };
}
