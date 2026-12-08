import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';

import styles from './_shell.module.css';

// 미리보기 전환 링크 — 안을 고른 뒤 지운다
const VARIANTS = [
  { key: 'D', label: '확정안', to: '/about' },
  { key: 'A', label: '예전 디자인 1', to: '/about-a' },
  { key: 'E', label: '예전 디자인 2', to: '/about-e' },
  { key: 'B', label: '인쇄용', to: '/about-b' },
];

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

// 사이트의 다른 페이지가 각자 그리는 상단 메뉴와 같은 것 (기본 내비게이션은 전역에서 숨겨져 있다)
function SiteNav() {
  const iconSrc = useBaseUrl('/img/logo.png');
  return (
    <nav className={styles.topNav} aria-label="사이트 메뉴">
      <Link to="/" className={styles.topNavLogo}>
        <img src={iconSrc} alt="히리로그" className={styles.topNavLogoImg} />
      </Link>
      <span className={styles.topNavDivider} />
      <Link to="/blog" className={styles.topNavLink}>log</Link>
      <Link to="/docs" className={styles.topNavLink}>docs</Link>
      <Link to="/about" className={styles.topNavLink} aria-current="page">about</Link>
    </nav>
  );
}

// about 계열 공용 틀: 사이트 메뉴(fixed) + 미리보기 전환 링크
export default function Shell({ variant, noindex = true, children }) {
  return (
    <Layout title="Portfolio" description="하유경 Portfolio">
      <Head>
        {noindex && <meta name="robots" content="noindex" />}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </Head>
      <div className={styles.siteRoot}>
        <SiteNav />
        <nav className={styles.switcher} aria-label="미리보기 안 전환">
          <span>미리보기</span>
          {VARIANTS.map(v => (
            <Link key={v.key} to={v.to} aria-current={v.key === variant ? 'page' : undefined}>{v.label}</Link>
          )).reduce((acc, el, i) => (i ? [...acc, <span key={`s${i}`}>·</span>, el] : [el]), [])}
        </nav>
        {children}
      </div>
    </Layout>
  );
}
