import React from 'react';
import Link from '@docusaurus/Link';
import SiteNav from '../SiteNav';
import PostList from '../PostList';
import styles from './styles.module.css';

// /blog, /docs 목록 페이지의 틀 — 홈 아래쪽 최근 글 목록과 같은 모양.
export default function ListPage({ current, children }) {
  return (
    <div className={styles.page}>
      <SiteNav current={current} />
      <main className={styles.inner}>{children}</main>
    </div>
  );
}

// 라벨 한 줄 + 글 목록. more: { to, label } 이면 오른쪽에 링크, 아니면 글 수.
export function ListSection({ label, items, more }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.label}>
        <span>{label}</span>
        {more
          ? <Link to={more.to} className={styles.aside}>{more.label}</Link>
          : <span className={styles.aside}>{items.length}</span>}
      </h2>
      <PostList items={items} />
    </section>
  );
}
