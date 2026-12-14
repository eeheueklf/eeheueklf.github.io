/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import clsx from 'clsx';
import { useBlogPost } from '@docusaurus/theme-common/internal';
import BlogPostItemContainer from '@theme/BlogPostItem/Container';
import BlogPostItemHeader from '@theme/BlogPostItem/Header';
import BlogPostItemContent from '@theme/BlogPostItem/Content';
import type { Props } from '@theme/BlogPostItem';
import Link from '@docusaurus/Link';
import { usePluginData } from '@docusaurus/useGlobalData';
import { CATEGORIES } from '@site/src/data/categories';
import styles from './styles.module.css';

function useContainerClassName() {
  const { isBlogPostPage } = useBlogPost();
  return !isBlogPostPage ? 'margin-bottom--xl' : undefined;
}

export default function BlogPostItem({
  children,
  className,
}: Props): JSX.Element {
  const containerClassName = useContainerClassName();
  const { metadata } = useBlogPost();
  const { posts } = usePluginData('docusaurus-plugin-content-blog') as { posts: { permalink: string }[] };
  const index = posts.findIndex(post => post.permalink === metadata.permalink);
  const category = metadata.tags.map(tag => tag.label).find(label => CATEGORIES.includes(label));
  const path = ['FILES', category, index >= 0 && `No.${String(posts.length - index).padStart(3, '0')}`]
    .filter(Boolean)
    .join(' / ');

  return (
    <div className="page-wrapper">
      <nav className={styles.top} aria-label="사이트 메뉴">
        <Link to="/">← files</Link>
        <span>{path}</span>
      </nav>
      <main>
        <article>
          <BlogPostItemContainer className={clsx('container', containerClassName, className)}>
            <BlogPostItemHeader />
            <BlogPostItemContent>{children}</BlogPostItemContent>
          </BlogPostItemContainer>
        </article>
      </main>
      <footer className={styles.footer}>
        <span className={styles.footerText}>© 2026 히리로그</span>
      </footer>
    </div>
  );
}
