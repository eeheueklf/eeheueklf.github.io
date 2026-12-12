import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import SiteNav from '@site/src/components/SiteNav';

import styles from './_shell.module.css';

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

// /about 의 틀: 사이트 레이아웃 + 상단 메뉴(fixed)
export default function Shell({ children }) {
  return (
    <Layout title="Portfolio" description="하유경 Portfolio">
      <Head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </Head>
      <div className={styles.siteRoot}>
        <SiteNav current="about" />
        {children}
      </div>
    </Layout>
  );
}
