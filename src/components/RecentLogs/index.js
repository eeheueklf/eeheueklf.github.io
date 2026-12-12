import React from 'react';
import recentLogs from '@site/src/data/recent-blogs.json';
import PostList from '../PostList';

export default function RecentLogs() {
  return <PostList items={recentLogs} />;
}
