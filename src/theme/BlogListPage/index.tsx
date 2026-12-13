import React from 'react';
import clsx from 'clsx';
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import type {Props} from '@theme/BlogListPage';
import ListPage from '@site/src/components/ListPage';
import PostList from '@site/src/components/PostList';

function BlogListPageMetadata(props: Props): JSX.Element {
  const {metadata} = props;
  return <PageMetadata title={metadata.blogTitle} description={metadata.blogDescription} />;
}

// 모든 글을 최신순으로, 맨 위 글은 크게.
// 설명은 frontmatter description 만 쓴다(본문 첫 문단 자동 요약은 쓰지 않음).
// 썸네일은 frontmatter image — 상대 경로면 Docusaurus 가 assets.image 로 해석해 준다.
function BlogListPageContent({items}: Props): JSX.Element {
  const {withBaseUrl} = useBaseUrlUtils();
  const posts = items.map(({content}) => {
    const {metadata, assets} = content;
    const {description, image} = metadata.frontMatter;
    const thumb = assets.image ?? (image ? withBaseUrl(image) : undefined);
    return {
      title: metadata.title,
      date: metadata.date,
      path: metadata.permalink,
      readingTime: metadata.readingTime,
      ...(description ? {description} : {}),
      ...(thumb ? {image: thumb} : {}),
    };
  });
  return (
    <ListPage current="blog" title="Log" description="프론트엔드 개발 회고와 성장 기록">
      <PostList items={posts} featured />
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
