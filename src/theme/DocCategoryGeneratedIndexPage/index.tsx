import React from 'react';
import {
  PageMetadata,
  useCurrentSidebarCategory,
} from '@docusaurus/theme-common';
import type {PropSidebarItem, PropSidebarItemCategory} from '@docusaurus/plugin-content-docs';
import useBaseUrl from '@docusaurus/useBaseUrl';
import type {Props} from '@theme/DocCategoryGeneratedIndexPage';
import docMetaMap from '@site/src/data/doc-tags.json';
import ListPage, {ListSection} from '@site/src/components/ListPage';

type DocMeta = {date: string | null; description?: string};
type Post = {title: string; date?: string; path: string; description?: string};

// 카테고리 아래(하위 카테고리 포함)의 문서를 한 줄로 펴서 최신순으로. 날짜 없는 문서는 맨 뒤.
function collectDocs(items: PropSidebarItem[]): Post[] {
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

// /docs 는 하위 카테고리마다 한 묶음, 카테고리 페이지(/docs/dev 등)는 한 묶음.
function DocCategoryGeneratedIndexPageContent({categoryGeneratedIndex}: Props): JSX.Element {
  const category = useCurrentSidebarCategory();
  const subCategories = category.items.filter(
    (item): item is PropSidebarItemCategory => item.type === 'category',
  );
  const looseDocs = collectDocs(category.items.filter(item => item.type !== 'category'));

  const sections = subCategories.length > 0
    ? [
        ...(looseDocs.length > 0 ? [{label: categoryGeneratedIndex.title, items: looseDocs}] : []),
        ...subCategories.map(sub => ({
          label: sub.label,
          items: collectDocs(sub.items),
          more: sub.href ? {to: sub.href, label: '카테고리 보기 →'} : undefined,
        })),
      ]
    : [{label: categoryGeneratedIndex.title, items: looseDocs}];

  return (
    <ListPage current="docs">
      {sections.map(section => (
        <ListSection key={section.label} {...section} />
      ))}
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
