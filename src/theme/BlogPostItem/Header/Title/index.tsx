/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import {useBlogPost} from '@docusaurus/theme-common/internal';
import Heading from '@theme/Heading';

export default function BlogPostItemHeaderTitle(): JSX.Element {
  const {metadata} = useBlogPost();
  const {title} = metadata;
  return (
    <Heading as="h1" className="hanna-text">{title}</Heading>
  );
}
