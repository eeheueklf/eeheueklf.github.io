import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const pad = n => String(n).padStart(2, '0');

function formatDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

// 썸네일이 없는 글은 로고를 얹은 빈 판으로.
function Thumb({ image }) {
  const logo = useBaseUrl('/img/logo.webp');
  return (
    <span className={styles.thumb}>
      {image
        ? <img src={image} alt="" loading="lazy" decoding="async" className={styles.thumbImg} />
        : <img src={logo} alt="" className={styles.placeholder} />}
    </span>
  );
}

// 글 목록 한 묶음 (/blog, /docs). items: [{ title, date?, path, description?, image?, readingTime? }]
// image 는 이미 baseUrl 이 붙은 주소. featured 면 첫 글을 크게.
export default function PostList({ items, featured = false }) {
  return (
    <ul className={styles.list}>
      {items.map((item, i) => (
        <li key={item.path}>
          <Link to={item.path} className={clsx(styles.row, featured && i === 0 && styles.featured)}>
            <Thumb image={item.image} />
            <span className={styles.body}>
              <span className={styles.title}>{item.title}</span>
              {item.description && <span className={styles.desc}>{item.description}</span>}
              {(item.date || item.readingTime) && (
                <span className={styles.meta}>
                  {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
                  {item.readingTime && <span>{Math.max(1, Math.round(item.readingTime))}분</span>}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
