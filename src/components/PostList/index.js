import React from 'react';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

function formatDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// 글 목록 한 묶음 (홈, /blog, /docs). items: [{ title, date, path, description? }]
export default function PostList({ items }) {
  return (
    <ul className={styles.list}>
      {items.map(item => (
        <li key={item.path}>
          <Link to={item.path} className={styles.row}>
            <time className={styles.date} dateTime={item.date}>{item.date ? formatDate(item.date) : ''}</time>
            <span className={styles.body}>
              <span className={styles.title}>{item.title}</span>
              {item.description && <span className={styles.desc}>{item.description}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
