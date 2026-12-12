import React from 'react';
import clsx from 'clsx';
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import type {Props} from '@theme/BlogListPage';
import ListPage, {ListSection} from '@site/src/components/ListPage';

function BlogListPageMetadata(props: Props): JSX.Element {
  const {metadata} = props;
  return <PageMetadata title={metadata.blogTitle} description={metadata.blogDescription} />;
}

// 홈 아래쪽 최근 글 목록과 같은 모양으로 모든 글을 최신순으로.
// 설명은 홈과 같이 frontmatter description 만 쓴다(본문 첫 문단 자동 요약은 쓰지 않음).
function BlogListPageContent({items}: Props): JSX.Element {
  const posts = items.map(({content}) => {
    const {metadata} = content;
    const description = metadata.frontMatter.description;
    return {
      title: metadata.title,
      date: metadata.date,
      path: metadata.permalink,
      ...(description ? {description} : {}),
    };
  });
  return (
    <ListPage current="blog">
      <ListSection label="Log" items={posts} />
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
