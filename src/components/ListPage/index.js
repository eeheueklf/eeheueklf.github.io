import React from 'react';
import SiteNav from '../SiteNav';
import styles from './styles.module.css';

// /blog 목록 페이지의 틀. title 이 있으면 맨 위에 큰 제목과 소개 한 줄.
export default function ListPage({ current, title, description, children }) {
  return (
    <div className={styles.page}>
      <SiteNav current={current} />
      <main className={styles.inner}>
        {title && (
          <header className={styles.header}>
            <h1 className={styles.title}>{title}</h1>
            {description && <p className={styles.description}>{description}</p>}
          </header>
        )}
        {children}
      </main>
    </div>
  );
}
