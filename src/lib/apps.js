import { AI_AUTOMATION, PROJECTS } from '../components/about/content';

// JSX 로 적힌 이력서 문장에서 글자만 (관련 글 링크 같은 컴포넌트는 뺀다)
const textOf = node => {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(textOf).join('');
  return typeof node?.type === 'function' ? '' : textOf(node?.props?.children ?? '');
};

// 데모(설치형은 릴리스)가 있는 프로젝트를 서류철 맨 앞 'apps' 칸의 종이로. 글처럼 최신 개발순, 번호는 오래된 것부터.
export const APPS = [...PROJECTS, ...AI_AUTOMATION].flatMap(project => {
  const demo = project.links.find(link => /^(Demo|Releases)/.test(link.label));
  if (!demo) return [];
  const parts = project.sub.split(' · ');
  return [{ project, demo, kind: parts[0], period: parts[parts.length - 1] }];
}).sort((a, b) => b.period.localeCompare(a.period)).map(({ project, demo, kind, period }, i, apps) => ({
  key: project.id,
  name: project.name,
  num: `APP.${String(apps.length - i).padStart(2, '0')}`,
  title: `${project.name} — ${kind}`,
  side: period.replace(/\s*\(.*\)$/, ''),
  icon: project.icon,
  preview: project.desc ?? textOf(project.items[0]),
  to: demo.href,
  external: !demo.href.startsWith(import.meta.env.SITE),
}));
