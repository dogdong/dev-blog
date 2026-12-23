# dogdong · 开发博客

[主站](https://dogdong.github.io/dev-blog/) · [英文版](https://dogdong.github.io/dev-blog/en/)

使用 Node.js 24、pnpm 11。在仓库根目录执行 `pnpm install --frozen-lockfile` 安装依赖。

## 写文章

```sh
pnpm post swift-concurrency "Swift 并发实践"
```

打开生成的 `docs/posts/swift-concurrency.md`，补充摘要、分类、标签和正文。也可以直接手写 Markdown。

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

- 发布前将日期改为实际发布日期，设为 `draft: false`。未来日期只影响排序，不会延迟发布。
- 草稿不生成页面，也不进入列表、搜索和 RSS。公开仓库中提交的源文件仍然公开，私密草稿请留在本地。放在 `docs/public` 的文件始终公开。
- 日期格式为 YYYY-MM-DD。标题可以取自正文的一级标题。摘要、分类和标签可选。
- 图片可放在 `docs/public/images/`，正文用 `![说明](/images/example.png)`。
- 翻译可用 `pnpm post swift-concurrency "Swift concurrency" en` 创建。同名文件自动配对，翻译需自行撰写。没有译文时切换语言进入另一语言的文章列表。
- 首页显示当前语言最新三篇，文章页按月份归档，支持分类和标签筛选。阅读时间按中文每分钟 350 字、英文 220 词估算。

## 预览与发布

```sh
pnpm docs:dev
```

开发预览会跳过草稿。要预览某篇草稿，先在本地改成 false，预览后按需改回。新增、删除文章或更改文章头部信息后重启开发服务以刷新目录。

```sh
pnpm docs:build
pnpm docs:preview
```

构建后可预览完整站点和 RSS。执行 `pnpm test:blog` 会在临时目录检查排序、草稿隔离、双语跳转和 RSS。

只提交准备发布的文件。推送到 main 后 GitHub Actions 自动发布。

```sh
git add docs/posts/swift-concurrency.md
git commit -m "发布 Swift 并发实践"
git push origin main
```

[中文 RSS](https://dogdong.github.io/dev-blog/feed.xml) · [English RSS](https://dogdong.github.io/dev-blog/en/feed.xml)
