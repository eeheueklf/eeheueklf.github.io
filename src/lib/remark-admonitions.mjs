import { visit } from 'unist-util-visit';

// :::note … ::: 상자를 Docusaurus 때와 같은 구조·클래스로 (src/styles/markdown.css 의 .admonition 규칙이 이 모양을 꾸민다). 아이콘 없이, 제목이 있을 때만 제목 줄을 둔다
export const ADMONITIONS = {
  note: { alert: 'secondary' },
  tip: { alert: 'success' },
  info: { alert: 'info' },
  warning: { alert: 'warning' },
  danger: { alert: 'danger' },
};

const escape = text => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export default function remarkAdmonitions() {
  return tree => {
    visit(tree, 'containerDirective', node => {
      const type = ADMONITIONS[node.name];
      if (!type) return;
      // :::tip[제목] 의 제목은 첫 문단으로 들어온다 (directiveLabel)
      let title = '';
      if (node.children[0]?.data?.directiveLabel) {
        title = node.children.shift().children.map(child => child.value ?? '').join('');
      }
      node.data = { hName: 'div', hProperties: { className: ['theme-admonition', `theme-admonition-${node.name}`, 'admonition', 'alert', `alert--${type.alert}`] } };
      node.children = [
        ...(title ? [{ type: 'html', value: `<div class="admonitionHeading">${escape(title)}</div>` }] : []),
        { type: 'admonitionContent', data: { hName: 'div', hProperties: { className: ['admonitionContent'] } }, children: node.children },
      ];
    });
  };
}
