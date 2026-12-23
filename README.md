<div align="center">
  <a href="https://blog.chatgpt168.shop/" target="_blank">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./.github/otto-dark.svg">
      <img src="./.github/otto-light.svg" width="212" alt="OTTO">
    </picture>
  </a>

# 奥托的开发博客

记录移动开发、前端实践、AI 协作与个人作品的中英双语博客。

[![中文站点](https://img.shields.io/badge/中文站点-访%20问-4F46E5?style=for-the-badge&logo=github&logoColor=white)](https://blog.chatgpt168.shop/)
[![English](https://img.shields.io/badge/English-Visit-2563EB?style=for-the-badge&logo=googletranslate&logoColor=white)](https://blog.chatgpt168.shop/en/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/yy-otto/dev-blog)

![VitePress](https://img.shields.io/badge/VitePress-646CFF?style=flat-square&logo=vitepress&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-11-F69220?style=flat-square&logo=pnpm&logoColor=white)

</div>

## 功能特性

- **中英双语**：中文与英文独立文章目录，支持语言切换和同名文章配对。
- **文章归档**：按年月归档，支持分类、标签和日期筛选。
- **草稿隔离**：草稿不会进入站点、搜索或 RSS，构建前即可切换发布状态。
- **RSS 订阅**：自动生成中英文 RSS，每种语言独立输出。
- **本地搜索**：内置 VitePress 本地全文搜索。
- **交互首页**：使用 Vue 和 Three.js 展示可敲击、可发声的机械键盘。
- **阅读体验**：支持深浅色模式、目录、阅读时长和本地站内搜索。
- **自动部署**：推送到 `main` 分支后，由 GitHub Actions 自动构建并发布到 GitHub Pages。

## 技术栈

- [VitePress 2](https://vitepress.dev/)：静态站点与文档主题
- [Vue 3](https://vuejs.org/)：交互组件
- [Three.js](https://threejs.org/)：首页键盘与动画
- [TypeScript](https://www.typescriptlang.org/)：站点配置和构建脚本
- [pnpm](https://pnpm.io/)：依赖管理与脚本执行
- [GitHub Actions](https://github.com/features/actions) / [GitHub Pages](https://pages.github.com/)：构建与部署

## 本地开发

环境要求：Node.js 24、pnpm 11。

```bash
git clone https://github.com/yy-otto/dev-blog.git
cd dev-blog
pnpm install --frozen-lockfile
pnpm docs:dev
```

本地开发服务器默认运行在 `http://localhost:5173/`。

## 写文章

通过脚本创建一篇中文草稿：

```bash
pnpm post swift-concurrency "Swift 并发实践"
```

创建英文草稿：

```bash
pnpm post swift-concurrency "Swift concurrency" en
```

脚本会生成 `docs/posts/swift-concurrency.md` 或 `docs/en/posts/swift-concurrency.md`。文章也可以直接手写。

```markdown
---
title: Swift 并发实践
date: 2026-12-23
description: 记录项目中并发问题的排查过程。
category: 开发笔记
tags: [Swift, 并发]
draft: true
---

# Swift 并发实践

正文写在这里。
```

- 发布前将 `draft` 改为 `false`，并将 `date` 设为实际发布日期。
- 日期格式必须为 `YYYY-MM-DD`；未来日期只影响排序，不会延迟发布。
- 摘要、分类和标签可选，未填写分类时分别使用「随笔」或 `Notes`。
- 图片放在 `docs/public/images/`，在正文中使用 `![说明](/images/example.png)`。
- 中英文文章使用相同的相对路径时会自动配对；缺少译文时切换语言会回到对应语言的文章列表。
- 草稿不生成页面，也不会进入文章列表、搜索和 RSS。公开仓库中的草稿源文件仍然可见，请勿提交包含敏感信息的草稿。

## 构建与测试

```bash
pnpm docs:build
pnpm docs:preview
pnpm test:blog
```

`pnpm docs:preview` 可预览完整构建；`pnpm test:blog` 会在临时目录检查文章排序、草稿隔离、中英双语跳转和 RSS 输出。

新增、删除文章或修改文章头部信息后，请重启开发服务以刷新目录。

## 部署

推送到 `main` 分支后，[Deploy VitePress to GitHub Pages](.github/workflows/deploy.yml) 工作流会：

1. 安装 Node.js 24 和 pnpm 11。
2. 安装锁定版本的依赖。
3. 构建 VitePress 站点。
4. 发布到 GitHub Pages。

也可以在仓库的 **Actions** 页面手动运行部署工作流。

## 项目结构

```text
docs/
├── posts/                 中文文章
├── en/posts/              英文文章
├── public/                图片、音频和公开资源
└── .vitepress/
    ├── config.mts         站点配置与本地化
    ├── catalog.mts        文章目录与 RSS
    └── theme/             Vue 组件与 Three.js 动画
scripts/
├── new-post.mjs           创建文章草稿
└── test-blog.mjs          构建与行为测试
.github/workflows/
└── deploy.yml             GitHub Pages 部署
```

## 订阅

- [中文 RSS](https://blog.chatgpt168.shop/feed.xml)
- [English RSS](https://blog.chatgpt168.shop/en/feed.xml)
