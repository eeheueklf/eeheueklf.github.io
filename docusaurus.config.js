// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import { themes as prismThemes } from 'prism-react-renderer';
import blogPlugin, { validateOptions as validateBlogOptions } from '@docusaurus/plugin-content-blog';

// 기본 블로그 플러그인에 홈 글 서랍이 쓸 글 목록(전역 데이터)을 더하고, 글 페이지만 만든다.
// 목록(/blog)·태그(/blog/tags/…) 페이지는 홈 서류철이 대신한다. 보관함은 archiveBasePath: null 로 끈다.
const SKIPPED_PAGES = ['@theme/BlogListPage', '@theme/BlogTagsListPage', '@theme/BlogTagsPostsPage'];

async function blogWithPostList(context, options) {
  const plugin = await blogPlugin(context, options);
  return {
    ...plugin,
    async contentLoaded(args) {
      const { addRoute } = args.actions;
      await plugin.contentLoaded({
        ...args,
        actions: {
          ...args.actions,
          addRoute: route => { if (!SKIPPED_PAGES.includes(route.component)) addRoute(route); },
        },
      });
      args.actions.setGlobalData({
        posts: args.content.blogPosts
          .filter(({ metadata }) => !metadata.unlisted)
          .map(({ metadata }) => ({
            title: metadata.title,
            permalink: metadata.permalink,
            date: metadata.date,
            readingTime: metadata.readingTime,
            tags: metadata.tags.map(tag => tag.label),
          })),
      });
    },
  };
}
blogWithPostList.validateOptions = validateBlogOptions;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: '히리로그',
  tagline: '/프론트엔드 개발로그',
  favicon: 'img/icon.png',
  trailingSlash: false,

  url: 'https://eeheueklf.github.io',
  baseUrl: '/',

  organizationName: 'eeheueklf',
  projectName: 'eeheueklf.github.io',

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'ko',
    locales: ['ko'],
  },

  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap',
      type: 'text/css',
    },
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: false,
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        gtag: process.env.NODE_ENV === 'production' ? {
          trackingID: "G-NE35MDLPZW",
          anonymizeIP: true,
        } : undefined,
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/tags/**'],
          filename: 'sitemap.xml',
        },
      }),
    ],
  ],

  plugins: [
    [
      blogWithPostList,
      {
        path: 'content/blog',
        routeBasePath: 'blog',
        archiveBasePath: null,
        postsPerPage: 'ALL',
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        // 옮기거나 합친 글의 옛 주소 (새 주소 -> 옛 주소들).
        // 글은 blog-posts 저장소에 있어서 새 주소가 아직 없거나 옛 글이 아직 남아 있을 수 있다.
        // createRedirects 는 실제로 있는 주소에만 불리고, 옛 주소에 글이 남아 있으면
        // 플러그인이 경고만 내고 그 리다이렉트를 건너뛰므로 어느 쪽이든 빌드가 깨지지 않는다.
        // docs 는 log 로 합쳤다: /docs/<폴더>/<글> → /blog/<폴더>/<글>. 목록 페이지들(/blog, 옛 docs 목록) → 홈 서류철.
        createRedirects(existingPath) {
          const oldPaths = {
            '/docs/programmers/retrospective': ['/blog/programmers'],
            '/blog/blog-new-day': ['/blog/blog-docusaurus'],
            '/': ['/blog', '/blog/archive', '/blog/tags', '/docs', '/docs/dev', '/docs/fe-roadmap', '/docs/framework', '/docs/js-deep-dive', '/docs/programmers'],
          };
          const movedDoc = existingPath.match(/^\/blog(\/(?:dev|dev-log|fe-roadmap|framework|js-deep-dive|programmers)\/.+)$/);
          if (movedDoc) return [`/docs${movedDoc[1]}`];
          return oldPaths[existingPath];
        },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/docusaurus-social-card.jpg',
      metadata: [{
        name: "google-site-verification",
        content: "fhdIMfm7eKRtHRKiRQ5quuM9xGeD5qNnWKm-hnjb-Qc"
      }],
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
