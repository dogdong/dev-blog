import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'dogdong · 开发博客',
  description: '记录开发、产品与实践的个人博客',
  base: '/dev-blog/',
  cleanUrls: false,
  lastUpdated: true,
  themeConfig: {
    siteTitle: 'dogdong',
    nav: [
      { text: '首页', link: '/' },
      { text: '文章', link: '/posts/' },
      { text: '作品', link: '/projects/' },
      { text: '关于', link: '/about' }
    ],
    sidebar: {
      '/posts/': [
        { text: '文章', items: [
          { text: '全部文章', link: '/posts/' },
          { text: '从这里开始', link: '/posts/hello' }
        ] }
      ]
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/dogdong' }],
    search: { provider: 'local' },
    footer: { message: '记录想法，持续构建。', copyright: '© 2026 dogdong' },
    outline: { label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '更新于' }
  }
})
