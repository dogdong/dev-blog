---
title: AI 辅助 iOS 开发：从写代码到做技术决策
date: 2026-12-23
description: 从 Codable 模型到搜索请求乱序，聊聊我会把哪些工作交给 AI，又会如何验证它给出的答案。
category: 开发实践
tags: [AI, iOS]
draft: false
---

# AI 辅助 iOS 开发：从写代码到做技术决策

搜索框里明明写着「Swift」，列表却突然变回了「S」的搜索结果。

如果我把这个问题交给 AI，它可能几秒钟就能给出一段防抖代码。可要是用户打字慢一点，每个字母之间停顿半秒，问题还会发生吗？

这个追问，恰好解释了我最近对 AI 辅助开发的一点体会。生成代码越来越快，想清楚**什么情况下这段代码还会出错**，反而值得我花更多时间。

## 01. 从重复工作开始

拿到接口样例后，我经常要做一遍字段映射。比如下面这份用户数据。

~~~json
{
  "user_id": 10086,
  "nickname": "dogdong",
  "avatar_url": "https://example.com/avatar.png",
  "is_vip": true
}
~~~

我会把脱敏后的样例交给 AI，要求生成符合 Swift 命名习惯的 Codable 模型，显式映射字段，并允许头像地址为空。

~~~swift
import Foundation

struct User: Codable {
    let userID: Int
    let nickname: String
    let avatarURL: URL?
    let isVIP: Bool

    enum CodingKeys: String, CodingKey {
        case userID = "user_id"
        case nickname
        case avatarURL = "avatar_url"
        case isVIP = "is_vip"
    }
}
~~~

这段代码能解析上面的样例。但在合进项目之前，我还会拿着接口文档确认几件事。

- 用户 ID 有没有可能是字符串，例如 `"10086"`？
- 没有头像时，接口会返回 `null`、空字符串，还是直接省略字段？
- VIP 状态有没有旧接口会返回数字 0 和 1？

把 `avatarURL` 声明为可选值，可以处理字段缺失或为 `null` 的情况。至于空字符串是否应该视为「没有头像」，还得看产品约定。类似地，默认的 Bool 解码也不会自动把数字 1 当成 true。

一份成功响应只能说明接口在某一次调用中返回了什么。要弄清楚客户端需要兼容哪些情况，我还得翻旧代码、看接口约定，或者和后端同事确认。

## 02. 让 AI 先读懂项目

「帮我写一个登录页面」很容易得到一个能独立运行的页面。接下来，我可能得花半天把新写的请求层、按钮样式和错误提示换成项目里已有的实现。

现在我更愿意先交代项目背景。下面是一份示例请求。

~~~text
先阅读现有登录模块，找出网络请求、验证码和错误提示的实现位置。

项目使用 Swift、UIKit、MVVM 和 SnapKit，最低支持 iOS 15。
复用 NetworkManager，不引入新依赖，不修改公共组件。

实现手机号和验证码登录。验证码发送成功后开始 60 秒倒计时，
请求期间禁止重复提交。处理输入校验和键盘收起。

先列出可以复用的代码、需要改动的文件和待确认的问题。
等我确认方案后再修改。
~~~

我尤其在意最后一句。如果 AI 发现项目已经有一个验证码组件，我希望先知道它缺了什么功能，再决定是扩展它，还是单独实现。

## 03. 防抖之后，为什么搜索结果还会错？

回到开头的例子。假设搜索逻辑运行在主执行器上，每次输入发生变化，就启动一个任务。为方便讨论，下面先略去错误处理。

~~~swift
func search(keyword: String) {
    Task {
        let result = try await service.search(keyword)
        self.items = result
    }
}
~~~

假设用户依次输入 S、Sw、Swift。三个请求都已经发出，服务端恰好先返回了最后一个。

| 返回顺序 | 对应的查询 | 更新后的列表 |
| --- | --- | --- |
| 1 | Swift | Swift 的结果 |
| 2 | Sw | Sw 的结果 |
| 3 | S | S 的结果 |

每一次赋值都可以在主执行器上安全完成，最终的列表依然是错的。这里缺少一条业务规则：**只有最近一次查询可以更新界面，包括错误提示。**

300 毫秒防抖可以减少快速输入时的请求数量。输入间隔超过 300 毫秒，多个请求仍然可能同时在途。下面这版示例把减少请求和防止旧结果回写分开处理，省略了 UIKit 绑定。

~~~swift
import Foundation

struct SearchItem: Sendable {
    let title: String
}

protocol SearchService: Sendable {
    func search(_ keyword: String) async throws -> [SearchItem]
}

@MainActor
final class SearchViewModel {
    private let service: any SearchService
    private var searchTask: Task<Void, Never>?

    private(set) var items: [SearchItem] = []
    private(set) var errorMessage: String?

    init(service: any SearchService) {
        self.service = service
    }

    func search(keyword: String) {
        searchTask?.cancel()
        errorMessage = nil

        guard !keyword.isEmpty else {
            items = []
            return
        }

        searchTask = Task { [weak self, service] in
            do {
                try await Task.sleep(nanoseconds: 300_000_000)
                let result = try await service.search(keyword)
                try Task.checkCancellation()
                self?.items = result
            } catch {
                guard !Task.isCancelled else { return }
                self?.errorMessage = error.localizedDescription
            }
        }
    }
}
~~~

这里有三个值得单独看的地方。

1. **先取消，再判断空输入。** 清空搜索框也是一次新操作。先取消旧任务，才能避免之前的结果重新填满空列表。
2. **等待期间响应取消。** 新字符在 300 毫秒内到来时，旧任务的等待会因取消而结束，省下一次请求。
3. **在写入前再次检查。** Swift 的任务取消需要代码配合。即便底层服务忽略取消并正常返回，旧任务也会在写入前停下。错误分支同样要检查，否则过期请求仍可能弹出错误。

如果以后在检查和赋值之间又加了一个 `await`，我会把取消检查移到最后一次等待之后。这种细节在审查后续改动时很容易漏掉。

### 怎么验证修复有效？

我用 Swift 6 在本地做了一次测试。模拟服务先扣住请求，等三个请求都发出，再按 Swift、Sw、S 的顺序逐个放行。每放行一次就检查列表，三次看到的都是 Swift。最后清空输入，列表也随之清空。

测试里故意让服务忽略取消，才能检验界面这一层有没有守住自己的规则。只在网络很快的环境里试着输入几次，很难稳定复现这个问题。

## 04. 让 AI 帮忙排查内存问题

假如一个页面反复进入、退出之后内存持续增长，我会先准备页面生命周期日志、相关闭包、定时器、通知监听代码，以及 Xcode Memory Graph 里观察到的引用路径。

接着，我会提出一个范围更小的问题。

> 请从仍然存活的 ViewController 开始，列出可能持有它的对象，标明强引用和弱引用。把能从代码确认的事实与尚待验证的推测分开。针对每个推测，说明在 Memory Graph 中应该看哪条引用路径，以及怎样用最小改动验证。

例如，看到闭包捕获了 self，我会继续问：谁持有这个闭包？它什么时候会被释放？如果闭包在请求完成后就会被释放，和一个由页面长期持有的重复定时器相比，排查方向就不同。

## 05. 合并代码前的检查清单

| 检查项 | 我会问的问题 |
| --- | --- |
| 系统兼容性 | 新 API 在最低支持版本上能用吗？ |
| 生命周期 | 页面退出后，谁还持有任务和回调？ |
| 并发 | 旧结果、旧错误或旧的加载状态会覆盖新状态吗？ |
| 性能 | 图片解码、数据转换等重活在哪里执行？ |
| 架构 | 项目已有的组件能否解决问题？ |
| 隐私 | 发给工具的日志里有没有令牌、用户信息或内部地址？ |
| 异常路径 | 断网、空数据、重复点击和取消都验证过吗？ |

有时最有用的一句追问是：「如果去掉刚才新增的两个协议，现有代码还缺哪项能力？」如果答案说不清楚，我通常会先选择改动更小的方案。

## 06. 开发者的判断体现在哪里

以前我会把「实现一个搜索框」当成一项任务。现在我更愿意先把它拆成几个能验收的行为：输入时何时发送请求，清空时显示什么，失败后是否保留旧结果，页面退出后是否还要继续请求。

其中有些问题需要和产品讨论，有些取决于现有架构，还有一些要到真机上测过才知道。能把这些问题提前找出来，团队在评审代码时就有了共同的判断标准。

## 07. 我现在的开发流程

我会先写下一个能复现问题的例子，再让 AI 阅读相关代码、提出方案。我负责比较取舍，选定改动范围，然后让 AI 协助实现并补充测试。最后回到最初的例子，检查它能不能通过，再看改动有没有影响其他路径。

拿搜索来说，验收标准可以写得很短。

> 无论旧请求何时返回，都不能覆盖用户最后一次输入对应的结果。

有了这句话，下一次换网络库或重构搜索页面时，我仍然知道该测什么。

## 写在最后

我曾经觉得，自己最熟悉的就是 iOS 开发。后来做这个博客时，我发现，换了技术栈，很多熟悉的问题又出现了。

比如首页那把 3D 键盘。最初我只想让 Tab 键发出一个音，结果浏览器同时把焦点移到了「最近文章」。如果直接禁用整个页面的 Tab，访客又没法用键盘导航。最后的处理是让访客点击键盘后进入演奏状态，按 Esc 或点击外部就恢复正常导航。

从 UIKit 到 Three.js，写法变了，问题却很熟悉：谁应该响应这次输入？什么时候把控制权交还给系统？

从键帽的水波纹、钢琴采样到 GitHub Pages 自动部署，这个博客也是我用 AI 探索移动端之外的一次实践。接下来，我想继续记录这些具体的选择，看看一个有开发经验的人，借助 AI 能独立把一个产品做到什么程度。
