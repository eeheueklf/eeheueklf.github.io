import React from 'react';
import {
  PageMetadata,
  useCurrentSidebarCategory,
} from '@docusaurus/theme-common';
import type {PropSidebarItem, PropSidebarItemCategory} from '@docusaurus/plugin-content-docs';
import useBaseUrl, {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import type {Props} from '@theme/DocCategoryGeneratedIndexPage';
import docMetaMap from '@site/src/data/doc-tags.json';
import ListPage, {ListSection} from '@site/src/components/ListPage';
import PostList from '@site/src/components/PostList';

type DocMeta = {date: string | null; description?: string; image?: string};
type Post = {title: string; date?: string; path: string; description?: string; image?: string};

// 카테고리 아래(하위 카테고리 포함)의 문서를 한 줄로 펴서 최신순으로. 날짜 없는 문서는 맨 뒤.
function collectDocs(items: PropSidebarItem[], withBaseUrl: (url: string) => string): Post[] {
  const posts: Post[] = [];
  const walk = (list: PropSidebarItem[]) => {
    for (const item of list) {
      if (item.type === 'category') walk(item.items);
      else if (item.type === 'link' && item.docId) {
        const meta = (docMetaMap as Record<string, DocMeta>)[item.docId];
        posts.push({
          title: item.label,
          path: item.href,
          ...(meta?.date ? {date: meta.date} : {}),
          ...(meta?.description ? {description: meta.description} : {}),
          ...(meta?.image ? {image: withBaseUrl(meta.image)} : {}),
        });
      }
    }
  };
  walk(items);
  return posts.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

function DocCategoryGeneratedIndexPageMetadata({categoryGeneratedIndex}: Props): JSX.Element {
  return (
    <PageMetadata
      title={categoryGeneratedIndex.title}
      description={categoryGeneratedIndex.description}
      keywords={categoryGeneratedIndex.keywords}
      image={useBaseUrl(categoryGeneratedIndex.image)}
    />
  );
}

// /docs 는 하위 카테고리마다 한 묶음, 카테고리 페이지(/docs/dev 등)는 제목 아래 바로 목록.
function DocCategoryGeneratedIndexPageContent({categoryGeneratedIndex}: Props): JSX.Element {
  const {withBaseUrl} = useBaseUrlUtils();
  const category = useCurrentSidebarCategory();
  const subCategories = category.items.filter(
    (item): item is PropSidebarItemCategory => item.type === 'category',
  );
  const looseDocs = collectDocs(category.items.filter(item => item.type !== 'category'), withBaseUrl);

  return (
    <ListPage
      current="docs"
      title={categoryGeneratedIndex.title}
      description={categoryGeneratedIndex.description}>
      {subCategories.length > 0 ? (
        <>
          {looseDocs.length > 0 && <PostList items={looseDocs} />}
          {subCategories.map(sub => (
            <ListSection
              key={sub.label}
              label={sub.label}
              items={collectDocs(sub.items, withBaseUrl)}
              more={sub.href ? {to: sub.href, label: '카테고리 보기 →'} : undefined}
            />
          ))}
        </>
      ) : (
        <PostList items={looseDocs} />
      )}
    </ListPage>
  );
}

export default function DocCategoryGeneratedIndexPage(props: Props): JSX.Element {
  return (
    <>
      <DocCategoryGeneratedIndexPageMetadata {...props} />
      <DocCategoryGeneratedIndexPageContent {...props} />
    </>
  );
}
