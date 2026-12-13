/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import {HtmlClassNameProvider, ThemeClassNames} from '@docusaurus/theme-common';
import {BlogPostProvider, useBlogPost} from '@docusaurus/theme-common/internal';
import Layout from '@theme/Layout';
import BlogPostItem from '@theme/BlogPostItem';
import type {Props} from '@theme/BlogPostPage';
import Unlisted from '@theme/Unlisted';

function BlogPostPageContent({children}: {children: ReactNode}): JSX.Element {
  const {unlisted} = useBlogPost().metadata;
  return (
    <Layout>
      {unlisted && <Unlisted />}
      <BlogPostItem>{children}</BlogPostItem>
    </Layout>
  );
}

export default function BlogPostPage(props: Props): JSX.Element {
  const BlogPostContent = props.content;
  return (
    <BlogPostProvider content={props.content} isBlogPostPage>
      <HtmlClassNameProvider
        className={clsx(
          ThemeClassNames.wrapper.blogPages,
          ThemeClassNames.page.blogPostPage,
        )}>
        <BlogPostPageContent>
          <BlogPostContent />
        </BlogPostPageContent>
      </HtmlClassNameProvider>
    </BlogPostProvider>
  );
}
