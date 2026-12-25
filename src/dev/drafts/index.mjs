// 초안 서랍(/drafts)은 개발 서버에만 있다. src/pages 밖에 두고 여기서만 이어 붙여서 배포한 블로그에는 들어가지 않는다
export default function drafts() {
  return {
    name: 'drafts',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command === 'dev') injectRoute({ pattern: '/drafts', entrypoint: new URL('./drafts.astro', import.meta.url) });
      },
    },
  };
}
