---
title: 一个 iOS 开发者，如何用 AI 从零搭建个人博客
date: 2026-12-23
description: 从一台已有的 VPS、一个走路不自然的宇航员，到一把会弹琴的 3D 键盘。我用 AI 搭建博客，也重新认识了自己的开发经验。
category: 开发实践
tags: [AI, iOS, VitePress, Three.js]
draft: false
---

# 一个 iOS 开发者，如何用 AI 从零搭建个人博客

做这个博客时，有一次我按下 Tab，听见一声钢琴，随后「最近文章」被选中了。

我本来只想让首页的机械键盘响一下。浏览器也没做错，它照常把焦点交给了下一个链接。

几轮修改之前，我还在跟 AI 讨论一个宇航员为什么走路不自然。再往前翻，我最初的问题甚至跟前端没什么关系。

> 我想在 VPS 上部署一个网站作品集。

从这句话到你正在看的页面，中间绕了不少路。

## 01. 服务器已经有了，博客却没用上它

我是做 iOS 开发的。想建这个站，最初有个很实际的原因。面试时，简历上能写「负责某个模块」，却很难在一两行里讲清楚当时遇到了什么问题、试过哪些方案，又为什么放弃其中几个。

我想给这些细节找个能长期保存的地方，顺便放自己的作品。

当时手上有一台跑 Ubuntu 24 的 VPS，上面已有一个 OpenVPN 服务。域名也有，只是已经用在了别处。我一边问 AI 要不要再买个域名，一边盘算着先装 Git，再配 Nginx 和 HTTPS。

聊到「以后怎么更新文章」时，需求反而清楚了。文章可以写成 Markdown，作品页也能提前生成。我需要的只是一个能把静态文件发出去的地方。

于是我保留了原来的博客和域名，另建了 [dev-blog 仓库](https://github.com/dogdong/dev-blog)，把新站放在 GitHub Pages。那台 VPS 继续干它原来的活。

## 02. 模板解决了启动问题，没解决我想要什么

第一站是 Hugo 和 Blowfish。页面很快就能跑起来，我却盯着首页问了一句：「怎么感觉空空的？」

![Blowfish 默认主页，中央是河豚图标和作者占位文字](/images/build-blog/blowfish.webp)

*最早保留下来的本地 Blowfish 默认页，作者信息还是模板占位符。*

我看了 [Justin3go](https://justin3go.com/) 和 [Katon](https://hellokaton.me/)，也用 Astro 试过极简排版和右侧 3D 作品。越看越觉得，我想要的是打开网站时能记住一个细节，点进文章后又能安静地读下去。

最终选了 VitePress 2.0 的预发布版。默认主题已经提供导航、深浅色切换、本地搜索和 Markdown 阅读界面。我把定制工作集中在首页、作品展示和文章目录，保留默认主题里好用的部分。

## 03. 被我反复推翻的首页

第一版有明确的方向：科技感。我们把星云、流星和宇航员放进了首页，给这个实验起名叫 CHRONOS。

![CHRONOS 原型，宇航员站在蓝色星云前，左侧是 Beyond the Known](/images/build-blog/chronos.webp)

*从保留下来的 CHRONOS 原型重新打开的首页。截图能留下星云，没法表现当时让我纠结的走路姿势。*

翻看当时的对话，需求是这样变化的。

> 这个太空人运动轨迹还是很奇怪，你直接改成步行吧。
>
> 人物走向远方吧。
>
> 宇航员走得也不自然，底部菜单这个黑条也丑死了，去掉。

后来连文章、作品和关于页也有了动态星云。等这些页面终于统一了，我却开始怀疑：访客打开文章时，还需要再看一次宇宙吗？

我们试过「问题交换机」，也试过让人拖动作品的「作品观测站」。有意思的是，我对宇宙逐渐失去了兴趣，却一直想保留那个「可以用手拖动」的动作。

这次用 AI 做原型，最大的收获是能亲手试掉一些想法。只看静态设计图，我大概还会觉得让宇航员走向远方是个好主意。

## 04. 最后只留一把键盘

极简版本的右侧一度像个小展厅。液态金属、GitHub 贡献城市、三维回环和机械键盘可以轮换，底下还有一排切换按钮。

![早期液态金属、贡献城市和只有三排字母的键盘模型并排展示](/images/build-blog/models.webp)

*用早期保留下来的 Three.js 模型代码重新布光并排渲染。右边的键盘当时只有三排字母。*

我最后给 AI 的要求很直接。

> 只保留机械键盘吧，下面的菜单啥的都去掉，机械键盘设计得真实一些，最好带上音效。

一把键盘放在开发者的桌上，谁都知道它能按。去掉那些按钮之后，反倒更容易让人伸手试一下。

![浅色首页，左侧为做软件也写博客，右侧为机械键盘](/images/build-blog/light.webp)

![深色首页，米白键帽和蓝色功能键在深色背景前](/images/build-blog/dark.webp)

*现在的首页首屏。深浅色模式共用同一套键盘模型。*

## 05. 用熟悉的 iOS 概念理解 Three.js

面对陌生框架时，我喜欢先找几个熟悉的支点。

| iOS 里熟悉的概念 | 在这个项目里对应的思路 |
| --- | --- |
| UIView 的父子层级 | 用 Group 组织外壳、底板和键帽，整体旋转 |
| hitTest | 用 Raycaster 从点击位置发射射线，找到命中的键帽 |
| CADisplayLink | 用 requestAnimationFrame 按时间更新按压深度和灯光 |

这些类比只能帮我入门。UIKit 里我习惯拿到视图坐标，到了 Three.js，点击位置要先换算成画布上的归一化坐标，再结合相机判断点中了哪个三维物体。

做一个最基础的键帽，代码其实很短。

~~~typescript
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const keyboard = new THREE.Group()
const geometry = new RoundedBoxGeometry(
  0.935, 0.54, 0.935, 3, 0.1
)
const material = new THREE.MeshStandardMaterial({
  color: 0xf3efe3,
  roughness: 0.42,
  metalness: 0
})
keyboard.add(new THREE.Mesh(geometry, material))
~~~

但把圆角方块排满五行，仍然很像一盘积木。真实感来自后面的调整：顶部比底部窄，不同行有轻微倾角，长键按实际宽度排布，键帽之间露出深色底板。

还有一个细节，是我低头看了一眼自己的 Mac 键盘才发现的。屏幕上的空格键右侧多了一个键。后来我们给 Mac 和 Windows 分别定义了底排布局，把左右 Command 也映射成了不同的按键。

## 06. 让光从按下的地方散开

键盘最初只有一道缓慢扫过的冰蓝色流光。我又问了一句：「能不能按下一个键的时候，流光从这个键向四周扩散，像水波纹一样？」

![按下 G 键后，冰蓝色光圈沿键缝向外扩散，逐渐消失](/images/build-blog/ripple.webp)

*从实际键盘录制的静音动图。回到[首页](/)点击键帽，就能听见声音。*

每次敲击只需要记住按键中心和触发时间。着色器计算当前位置离中心多远，再和不断增长的波纹半径比较。距离越接近半径，光就越亮。

下面是主波纹的简化计算。位置和键心都使用键盘局部坐标，所以拖动旋转键盘时，波纹也会跟着转。

~~~glsl
float distanceToKey = length(pt.xz - keyPosition);
float offset = distanceToKey - elapsedTime * 9.5;
float crest = 1.0 - smoothstep(0.035, 0.54, abs(offset));
float fade = 1.0 - smoothstep(0.18, 1.65, elapsedTime);
totalEmissiveRadiance += vec3(0.08, 0.78, 1.5) * crest * fade;
~~~

实际版本还加了一道较淡的余波，最多同时保留八组。连续敲击时，光圈会在键缝里相遇。

声音也改了几轮。先是机械轴声，后来所有键都弹同一个钢琴单音，敲几下就觉得单调。现在用 Web Audio API 播放一份钢琴采样，按键位改变播放速率，相邻键相差一个半音。

好处是只需下载一个音频文件。代价也听得出来，高音播放得更快，尾音更短，低音则被拉长。作为首页的小玩具，我愿意接受这个取舍。

## 07. 一个 Tab 键引发的问题

终于回到开头。第一次我只说「键盘四周有个边框」，AI 改了焦点样式。第二次移除了画布的 `tabindex`。边框消失了，焦点却跑到了下面的文章链接。

到这一步，我才把真正的需求讲清楚：访客正在弹琴时，Tab 是琴键。其他时候，它应该照常帮人浏览网页。

我们加了一个很小的状态，下面只保留核心逻辑，`canvas` 指向键盘画布。

~~~typescript
let playing = false

window.addEventListener('pointerdown', event => {
  playing = event.target === canvas
})

window.addEventListener('keydown', event => {
  if (event.code === 'Escape') playing = false
  if (event.code !== 'Tab') return

  if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {
    playing = false
    return
  }
  if (playing) event.preventDefault()
})
~~~

点击键盘后，普通 Tab 只触发琴键反馈。按 Esc、点击其他区域，或者使用 Shift + Tab，就会退出这个状态。实际代码还处理了窗口失焦和输入框等情况。

后来我们连续按了三次 Tab，焦点都没有落到文章链接上。按 Esc 再按 Tab，页面导航恢复了。

这让我想起 iOS 的第一响应者。换了技术栈，还是要回答同一个问题：**此刻谁该处理这次输入，什么时候把控制权交还给系统？**

## 08. 写下一篇文章，还要改几个文件？

最初的版本，每写一篇文章还要去编辑文章列表。首页也有写死的链接，甚至在宇宙主题退场之后，「星云间的滚动实验」还留在最近文章下面。

我希望以后只维护文章本身。于是我们让构建脚本扫描中英文文章目录，从每篇 Markdown 顶部读取日期、分类、标签和草稿状态。

~~~text
docs/
  posts/                 中文文章
  en/posts/              英文文章
  public/images/         文章配图
  .vitepress/
    catalog.mts          文章目录和 RSS
    theme/               首页、键盘和筛选菜单
scripts/
  new-post.mjs           新建草稿
  test-blog.mjs          测试文章构建
~~~

现在新建一篇文章可以这样做。

~~~bash
pnpm post my-next-post "下一篇开发笔记"
~~~

脚本会创建草稿。以这篇文章为例，发布时的头部信息如下。

~~~yaml
---
title: 一个 iOS 开发者，如何用 AI 从零搭建个人博客
date: 2026-12-23
category: 开发实践
tags: [AI, iOS, VitePress, Three.js]
draft: false
---
~~~

首页取最新三篇，文章页按年月归档，并生成分类和标签筛选。中英文文件路径相同时自动关联。缺少译文时，切换语言会回到对应语言的文章列表。两种语言各自有一份 RSS。

这里有个容易忽略的细节。设为 `draft: true` 可以让文章跳过网站构建，但公开仓库里提交过的源文件仍然可见。私密草稿我会留在本地。

## 09. 把发布变成一次普通的提交

做 iOS 时已经习惯了自动构建。博客也一样，本地先检查，再让 GitHub Actions 完成部署。

~~~bash
pnpm test:blog
pnpm docs:build
git add docs/posts/my-next-post.md
git commit -m "发布下一篇开发笔记"
git push origin main
~~~

测试脚本会在临时目录里创建几篇文章，检查首页排序、草稿隔离、双语跳转和 RSS。推送到 main 后，GitHub Actions 安装依赖、构建 VitePress，再把生成的静态文件交给 GitHub Pages。

![GitHub CLI 输出显示上一篇文章构建耗时 18 秒，部署耗时 9 秒](/images/build-blog/deploy.webp)

*上一篇文章的 [GitHub Actions 运行记录](https://github.com/dogdong/dev-blog/actions/runs/51353161429)，截取自 GitHub CLI 输出。*

从最初想在 VPS 上安装 Git，到现在写完文章推送一次就能上线，省下的是以后每次更新都要重复的工作。

## 10. AI 做了什么，我又做了什么？

AI 帮我搭原型、写 Vue 组件和着色器、配部署流程，也帮我整理这篇文章和英文版。我花了很多时间在试用、删减和重新描述问题上。

比如「去掉边框」和「演奏时按 Tab 不要选中下一篇文章」看起来只差几个字，最后修改的却是完全不同的代码。

也有没解决的问题。在我的 Mac 上，鼠标点右侧 Command 键帽有声音，按实体键却没有波纹，也没有声音。我们试了几种按键映射和松键补偿，仍然没能确认事件在哪一步丢失。我决定先把它记下来，继续做更影响日常写作的部分。

## 11. iOS 开发者还需要学前端吗？

搭博客之前，我说过一句话。

> 我现在唯一的能力就是 iOS 开发，别的开发我感觉都大同小异。

做完之后，这句话的前半句和后半句，我都想改一改。

状态管理、对象层级、事件传递、性能取舍，这些年积累的经验确实能带到新平台。可浏览器为什么移动焦点，射线怎样命中倾斜的键帽，部署到子目录后图片路径为什么会失效，这些仍然得具体去学。

变化在于，我可以先带着一个想做的东西出发。等问题真的出现在屏幕上，再去理解背后的机制。

最初，我只是想找个地方放文章和作品。最后却花了不少时间，琢磨一把虚拟键盘的键帽该倾斜多少，按下去时光应该往哪里走。

没有产品经理要求我给博客加一架钢琴。我只是自己想按一下。

大概这就是做个人项目最有意思的地方。

---

[项目源码](https://github.com/dogdong/dev-blog) · [去首页试弹](/) · [上一篇：AI 辅助 iOS 开发](./ai-assisted-ios-development.md)
