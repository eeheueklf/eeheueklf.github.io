// 이력서에서 쓰는 연락처와 바깥 링크 (메일은 새 창 없이)
export const CONTACTS = [
  { label: 'github.com/eeheueklf', href: 'https://github.com/eeheueklf' },
  { label: 'eeheueklf.github.io', href: 'https://eeheueklf.github.io/' },
  { label: 'eeheueklf@gmail.com', href: 'mailto:eeheueklf@gmail.com' },
];

export function ExtLink({ href, children, ...rest }) {
  const mail = href.startsWith('mailto:');
  return (
    <a href={href} {...(mail ? {} : { target: '_blank', rel: 'noopener noreferrer' })} {...rest}>
      {children}
    </a>
  );
}
