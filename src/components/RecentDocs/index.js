import React from 'react';
import recentDocs from '@site/src/data/recent-docs.json';
import PostList from '../PostList';

export default function RecentDocs() {
  return <PostList items={recentDocs} />;
}
