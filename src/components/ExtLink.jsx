// 바깥 링크는 새 창으로 (메일은 새 창 없이)
export function ExtLink({ href, children, ...rest }) {
  const mail = href.startsWith('mailto:');
  return (
    <a href={href} {...(mail ? {} : { target: '_blank', rel: 'noopener noreferrer' })} {...rest}>
      {children}
    </a>
  );
}
