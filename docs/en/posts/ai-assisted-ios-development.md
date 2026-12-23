---
title: "AI-Assisted iOS Development: From Writing Code to Making Technical Decisions"
date: 2026-12-23
description: How I use AI to draft Codable models, investigate out-of-order search results, and decide what to verify before merging a change.
category: Development
tags: [AI, iOS]
draft: false
---

# AI-Assisted iOS Development: From Writing Code to Making Technical Decisions

The search field says “Swift.” A moment later, the list jumps back to results for “S.”

If I describe that bug to an AI assistant, I’ll probably get a debounce implementation in seconds. But what happens if the user pauses for half a second between keystrokes?

That follow-up question captures a shift in how I work. As code gets quicker to produce, I find myself spending more time asking **under what conditions could this still fail?**

## 01. Start with the repetitive work

Mapping API fields to Swift properties is a good first task for an assistant. Here’s a sample response.

~~~json
{
  "user_id": 10086,
  "nickname": "dogdong",
  "avatar_url": "https://example.com/avatar.png",
  "is_vip": true
}
~~~

I give the assistant a sanitized example and ask for a Codable model with idiomatic Swift names, explicit coding keys, and an optional avatar URL.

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

The model decodes this response. Before merging it, I’d check a few details against the API contract.

- Can the user ID arrive as a string such as `"10086"`?
- When there’s no avatar, does the server return `null`, send an empty string, or omit the field?
- Do any older endpoints represent VIP status as the numbers 0 and 1?

An optional `avatarURL` handles a missing key or a null value. Whether an empty string should count as “no avatar” is a product decision. Likewise, the default Bool decoder won’t interpret the number 1 as true.

A successful response tells me what the server sent once. To find out what the app needs to support, I still have to read the existing code, check the contract, or talk to the backend team.

## 02. Give the assistant a way into the codebase

“Build me a login screen” can produce a perfectly usable standalone screen. I might then spend half a day replacing its networking layer, button styles, and error messages with components we already have.

Here’s how I’d frame the same task inside an existing project.

~~~text
Read the login module first. Find the networking code, verification
code flow, and error presentation logic.

The app uses Swift, UIKit, MVVM, and SnapKit. It supports iOS 15
and later. Reuse NetworkManager. Avoid new dependencies and changes
to shared components.

Implement sign-in with a phone number and verification code.
Start a 60-second countdown once the code is sent successfully.
Prevent duplicate submissions. Handle validation and keyboard dismissal.

List reusable code, files you expect to change, and open questions.
Wait for me to review the plan before editing.
~~~

The last two lines matter most to me. If the project already has a verification code component, I want to understand what it’s missing before deciding whether to extend it or build something separate.

## 03. Why search can still fail after debouncing

Back to the search field. Suppose the following method runs on the main actor and starts a task every time the input changes. I’ve left out error handling for now.

~~~swift
func search(keyword: String) {
    Task {
        let result = try await service.search(keyword)
        self.items = result
    }
}
~~~

The user enters S, Sw, and finally Swift. All three requests are in flight when the server finishes the last one first.

| Completion order | Query | Results on screen |
| --- | --- | --- |
| 1 | Swift | Swift |
| 2 | Sw | Sw |
| 3 | S | S |

Every assignment can safely run on the main actor and the final list can still be wrong. We need a rule: **only the latest query may update the UI, including its error message.**

A 300 ms debounce cuts down on requests during fast typing. Pause for longer than 300 ms between changes, though, and several requests can still overlap. This example handles request volume and stale responses separately. I’ve omitted the UIKit bindings.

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

Three details are worth a closer look.

1. **Cancel before checking for empty input.** Clearing the field is a new action too. Cancel the previous task first so its response can’t repopulate an empty list.
2. **Make the delay cancellable.** If another character arrives within 300 ms, cancellation interrupts the previous task’s sleep and saves a network call.
3. **Check again before writing.** Swift task cancellation is cooperative. Even if the service ignores cancellation and returns a value, the old task stops before assigning it. The error path needs a guard too, or an obsolete request could still display an error.

If a future edit introduces another `await` between the check and the assignment, I’d move the check past that last suspension point. That’s the kind of detail I look for in a follow-up review.

### How I tested it

I used a mock service that held each request until all three were in flight. Then I released them in the order Swift, Sw, S, checking the list after each response. It showed Swift all three times. Clearing the field emptied the list.

The mock deliberately ignored cancellation. That let me test whether the view model enforced the rule on its own. Typing a few queries on a fast connection would have made the failure much harder to reproduce.

## 04. Investigating memory growth with AI

Suppose memory usage keeps climbing as I open and close a screen. I’d start with lifecycle logs, the relevant closures, timers, notification observers, and the reference paths I can see in Xcode’s Memory Graph.

Then I’d narrow the question.

> Start with the view controller that’s still alive. List the objects that might be holding it, marking strong and weak references. Separate what the code proves from what still needs testing. For each hypothesis, identify a path to inspect in Memory Graph and the smallest change that could test it.

When a closure captures self, my next questions are “Who owns the closure?” and “When does that owner release it?” A completion handler released at the end of a request calls for a different investigation than a repeating timer retained by the screen.

## 05. My pre-merge checklist

| Area | Question |
| --- | --- |
| Compatibility | Does the new API work on the oldest supported OS? |
| Lifecycle | Who owns the tasks and callbacks after the screen closes? |
| Concurrency | Can stale data, errors, or loading indicators overwrite newer state? |
| Performance | Where do image decoding and expensive transformations run? |
| Architecture | Could an existing component handle this? |
| Privacy | Did I remove tokens, personal data, and internal URLs from logs shared with the tool? |
| Failure paths | Have I tested offline behavior, empty responses, repeated taps, and cancellation? |

One useful follow-up is “If we remove the two protocols you just added, what capability do we lose?” If I can’t get a clear answer, I usually start with the smaller change.

## 06. Where engineering judgment comes in

I used to think of “build a search field” as one task. Now I try to describe the observable behavior first. When should a request start? What should clearing the field do? Should a failure leave the previous results visible? Should the request continue after the screen closes?

Some questions need a product decision. Others depend on the architecture or require testing on a device. Bringing them up early gives everyone a common standard for reviewing the implementation.

## 07. The workflow I use

I start with a reproducible example, then ask the assistant to inspect the relevant code and propose options. I compare the trade-offs and choose the scope. Once that’s clear, I use AI to help implement the change and add tests. Finally, I go back to the original example and check nearby behavior for regressions.

For search, the acceptance criterion fits in one sentence.

> No matter when an older request completes, it must never overwrite results for the user’s latest input.

That sentence will still tell me what to test when we switch networking libraries or rebuild the screen.

## A lesson from this blog

For a long time, I thought of myself primarily as an iOS developer. Building this blog brought some surprisingly familiar problems into a very different stack.

Take the 3D keyboard on the homepage. I wanted Tab to play a note. The browser also moved focus to the latest article. Disabling Tab across the entire page would have made keyboard navigation difficult. The solution was to enter play mode when someone clicked the keyboard and restore normal navigation on Escape or a click elsewhere.

Moving from UIKit to Three.js changed the implementation. The questions felt familiar. Who should handle this input? When should the system take over again?

From the ripples across the keycaps and the piano sample to deployment on GitHub Pages, this blog has been my way of exploring work beyond mobile development with AI. I’ll keep writing about the decisions along the way as I find out how far an experienced developer can take a product independently.
