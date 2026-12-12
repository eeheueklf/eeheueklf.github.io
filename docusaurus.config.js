// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import { themes as prismThemes } from 'prism-react-renderer';
const fs = require("fs");
const path = require("path");

function countDocs(dir) {
  let count = 0;
  function walk(folder) {
    const files = fs.readdirSync(folder);
    for (const file of files) {
      const fullPath = path.join(folder, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        walk(fullPath);
      } else if (file.endsWith('.md') || file.endsWith('.mdx')) {
        count++;
      }
    }
  }
  walk(dir);
  return count;
}

const docsCount = countDocs(path.join(__dirname, 'content/docs'));
const blogCount = countDocs(path.join(__dirname, 'content/blog'));

const totalCount = docsCount + blogCount;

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
        docs: {
          path: 'content/docs',
          sidebarPath: './sidebars.js',
          routeBasePath: 'docs',
        },
        blog: {
          path: 'content/blog',
          routeBasePath: 'blog',
          postsPerPage: 'ALL',
          blogSidebarCount: 'ALL',
          blogSidebarTitle: 'All Posts',
          editUrl:
            'https://github.com/eeheueklf/eeheueklf.github.io/tree/main/',

        },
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
      '@docusaurus/plugin-client-redirects',
      {
        // 옮기거나 합친 글의 옛 주소 (새 주소 -> 옛 주소들).
        // 글은 blog-posts 저장소에 있어서 새 주소가 아직 없거나 옛 글이 아직 남아 있을 수 있다.
        // createRedirects 는 실제로 있는 주소에만 불리고, 옛 주소에 글이 남아 있으면
        // 플러그인이 경고만 내고 그 리다이렉트를 건너뛰므로 어느 쪽이든 빌드가 깨지지 않는다.
        createRedirects(existingPath) {
          const oldPaths = {
            '/docs/programmers/retrospective': ['/blog/programmers'],
            '/blog/blog-new-day': ['/blog/blog-docusaurus'],
          };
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
  customFields: {
    blogCount,
    docsCount,
    totalCount,
  },
};

export default config;
