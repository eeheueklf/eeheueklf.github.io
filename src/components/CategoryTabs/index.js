import React from 'react';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

// 목록 위 카테고리 탭. 고른 탭은 주소의 ?c= 로 남아 공유·뒤로 가기가 된다. current 가 null 이면 '전체'.
export default function CategoryTabs({ basePath, categories, current }) {
  const tabs = [{ label: '전체', to: basePath, active: current === null }].concat(
    categories.map(label => ({
      label,
      to: `${basePath}?c=${encodeURIComponent(label)}`,
      active: current === label,
    })),
  );
  return (
    <nav className={styles.tabs} aria-label="카테고리">
      {tabs.map(tab => (
        <Link
          key={tab.label}
          to={tab.to}
          className={styles.tab}
          aria-current={tab.active ? 'page' : undefined}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
