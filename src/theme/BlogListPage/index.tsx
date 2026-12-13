import React from 'react';
import clsx from 'clsx';
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import {useLocation} from '@docusaurus/router';
import {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import type {Props} from '@theme/BlogListPage';
import ListPage from '@site/src/components/ListPage';
import PostList from '@site/src/components/PostList';
import CategoryTabs from '@site/src/components/CategoryTabs';

// 글 frontmatter tags 중 이 이름이 카테고리. 탭 순서도 이 순서.
const CATEGORIES = ['개발기', '회고', '공부 노트', '알고리즘'];

function BlogListPageMetadata(props: Props): JSX.Element {
  const {metadata} = props;
  return <PageMetadata title={metadata.blogTitle} description={metadata.blogDescription} />;
}

// 모든 글을 최신순으로, '전체' 탭에서만 맨 위 글을 크게.
// 설명은 frontmatter description 만 쓴다(본문 첫 문단 자동 요약은 쓰지 않음).
// 썸네일은 frontmatter image — 상대 경로면 Docusaurus 가 assets.image 로 해석해 준다.
function BlogListPageContent({items, metadata}: Props): JSX.Element {
  const {withBaseUrl} = useBaseUrlUtils();
  const query = new URLSearchParams(useLocation().search).get('c');
  const category = query && CATEGORIES.includes(query) ? query : null;
  const posts = items.map(({content}) => {
    const {metadata: post, assets} = content;
    const {description, image} = post.frontMatter;
    const thumb = assets.image ?? (image ? withBaseUrl(image) : undefined);
    return {
      title: post.title,
      date: post.date,
      path: post.permalink,
      readingTime: post.readingTime,
      category: post.tags.map(tag => tag.label).find(label => CATEGORIES.includes(label)),
      ...(description ? {description} : {}),
      ...(thumb ? {image: thumb} : {}),
    };
  });
  const shown = category ? posts.filter(post => post.category === category) : posts;
  return (
    <ListPage current="blog" title="Log" description="프론트엔드 개발 기록과 공부 노트">
      <CategoryTabs basePath={metadata.permalink} categories={CATEGORIES} current={category} />
      <PostList items={shown} featured={!category} />
    </ListPage>
  );
}

export default function BlogListPage(props: Props): JSX.Element {
  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page.blogListPage,
      )}>
      <BlogListPageMetadata {...props} />
      <BlogListPageContent {...props} />
    </HtmlClassNameProvider>
  );
}
