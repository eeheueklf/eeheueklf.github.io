import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const LINKS = [
  { key: 'blog', to: '/blog', label: 'log' },
  { key: 'docs', to: '/docs', label: 'docs' },
  { key: 'about', to: '/about', label: 'about' },
];

// 밝은 바탕 페이지의 상단 메뉴 (기본 내비게이션은 전역에서 숨겨져 있다).
// current: 'blog' | 'docs' | 'about' — 지금 있는 메뉴를 진하게.
export default function SiteNav({ current }) {
  const iconSrc = useBaseUrl('/img/logo.webp');
  return (
    <nav className={styles.topNav} aria-label="사이트 메뉴">
      <Link to="/" className={styles.topNavLogo}>
        <img src={iconSrc} alt="히리로그" className={styles.topNavLogoImg} />
      </Link>
      <span className={styles.topNavDivider} />
      {LINKS.map(({ key, to, label }) => (
        <Link
          key={key}
          to={to}
          className={styles.topNavLink}
          aria-current={key === current ? 'page' : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
