---
title: When AI Writes My Code, What’s Left of My Edge?
date: 2026-12-24
description: Building a dancing robot and 13 browser tools made me rethink what my years as an iOS developer taught me about product decisions, debugging and shipping software.
category: Essays
tags: [AI, iOS, Personal Growth]
draft: false
---

# When AI Writes My Code, What’s Left of My Edge?

Something about coding with AI has been bothering me.

I spent years learning how to solve certain kinds of problems. Today I can describe one of them to an AI assistant and get a pretty good starting point in seconds. In unfamiliar territory, it can often put together a first version much faster than I can.

As an iOS developer, I keep coming back to one question.

**If writing code becomes a common skill, what will give me an edge?**

## 01. I used to count on my technical depth

For years, I had a clear sense of what it meant to get better at my job.

I studied Swift and Objective-C. I dug into UIKit, run loops, the Objective-C runtime, threading, memory management and performance. When I got stuck, I read documentation and source code, searched Stack Overflow and trawled through GitHub issues.

I loved finally figuring out a bug. The next time something similar happened, I’d know where to set a breakpoint while everyone else was still guessing. Those small wins added up to a quiet confidence.

Then AI started telling me where to set the breakpoint, too.

I was glad to save the time. After I closed the chat window, though, I wondered what would become of the experience that used to give me a head start of several hours.

## 02. I took on a project outside my specialty

This blog was my experiment.

I had little experience with frontend development. In the past, I would have made a study plan covering Vue, TypeScript, VitePress, CSS and Three.js, with GitHub Actions and deployment tacked on at the end.

By the time I finished writing that list, I might have lost interest in building the blog.

This time I started with what I wanted to see.

> Can we make the keyboard look a little more real?
>
> When I press a key, could the light ripple out from that key like a drop hitting water?
>
> Can the robot dance to the rhythm of my typing?

The site began with a blog template. I added a custom theme, Chinese and English pages, and light and dark modes. Eventually, the homepage acquired a 3D mechanical keyboard that plays piano notes and a little robot called KeyBot.

After launch, I added 13 browser tools, a developer resources page and sponsorship slots. GitHub Actions handles deployment.

I wrote about the build in [my previous post](./a-blog-with-ai.md). What surprised me most was how early I could open a browser and try an idea for myself. I still had plenty left on that reading list.

## 03. AI can write code. Can I tell it what I want?

Sometimes I have no idea what I want, either.

My first idea was a space-themed homepage with nebulae, shooting stars, planets and an astronaut walking through space.

It sounded great. Then I saw it move, and all I could think about was the astronaut’s legs. Why was he walking like that?

I asked the assistant to adjust his gait, change the direction he was heading and shrink the planets. Several revisions later, I realized I’d lost interest in that homepage, however naturally the astronaut might eventually walk.

I tried a minimalist layout, a piece of 3D art and a mechanical keyboard. For a while, I even wanted a human dancer on the keys. KeyBot was the one who stayed.

![KeyBot standing on the illuminated 3D mechanical keyboard on the dark version of Otto’s homepage](/images/ai-judgment/home-en.jpg)

What I love about the [homepage](/en/) now is what happens when a visitor taps a key. A piano note sounds, a ripple spreads across the keys, and the robot moves. The visitor gets to play along.

That last sentence was the hardest part of the brief to put into words. It took several prototypes to realize I wanted people to come in and play.

**The cheaper it gets to build another version, the more I have to think about which version to keep.**

## 04. Writing code and making a product take different skills

I felt this most clearly while building the [toolbox](/en/tools/).

At first I wanted a JSON formatter, Base64 and URL encoders and decoders, and a timestamp converter. Then I thought of image compression, QR code generation, a regular expression tester…

Each addition seemed useful on its own. Once I saw the growing list of categories and controls, I started cutting things. Did a dozen tools really need eight categories? Would anyone converting a single timestamp care about a favorites feature?

Another question came from my own work. Sometimes I’m debugging an API and I have a messy block of JSON that might contain user data. How comfortable would I feel pasting it into a website I’d just discovered?

![The English toolbox in light mode, showing search, four categories and tools for JSON, timestamps and image compression](/images/ai-judgment/tools-en.jpg)

I decided to run all 13 tools in the browser. There’s no account to create or sign-in step, and the tools can process inputs and produce results without sending either to a server.

That decision also spared me the work of maintaining a conversion service. The tools and the blog can live together on GitHub Pages.

I used to approach a feature request by thinking through the implementation. Now I also ask where I’d hesitate if I were the person using it.

## 05. How much do the fundamentals still matter?

The more I work with AI, the more I value my technical background.

Here’s a tiny example. While testing the homepage on my Mac, I pressed the right Command key and heard nothing. My first guess was that I’d missed a note when assigning sounds to the keys.

Then I noticed two things. Pressing the physical key produced no ripple, either. Clicking the very same key on screen with the mouse played a note.

That difference narrowed the search. I could start by checking whether the browser received a keyboard event and which virtual key it mapped to. The mouse click had already shown that the audio could play.

I eventually set that bug aside. I’d narrowed it down, but I still hadn’t established the cause.

It reminded me of investigating an unresponsive button on iOS. Did the touch reach the view? Did the callback run? Did the UI update on the right thread? I could bring that habit of breaking a problem down with me across languages and frameworks.

AI can propose a patch in seconds. I still need to know what evidence would confirm the fix and when to admit the issue remains open.

## 06. Five questions I ask myself now

**Can I spot a problem?** Opening several websites every day for small development tasks had become second nature. It took a while to ask which of those annoyances I could solve myself.

**Can I describe it precisely?** Compare “the keyboard is silent” with “pressing the physical right Command key produces no ripple, but clicking its on-screen counterpart plays a note.” Those reports lead to very different next steps.

**Can I judge the technical trade-offs?** Is a feature worth another dependency? Does the data need to leave the device? Who will be able to maintain this when something breaks?

**Can I tell when the experience feels off?** A dropdown arrow hugs the edge of a button. A second focus ring appears inside a search field. A functional test might pass every time, yet a visitor sees the awkward detail on every interaction.

**Can I finish the job?** Once the page runs, I still have to try another device, switch to English to check a longer heading, and open the live site after deployment to verify images and links. When I miss something, I have to come back and fix it.

That last question matters more to me these days. AI can help with every step. Someone still has to take responsibility for the result.

## 07. I want room to grow beyond iOS

If you’d asked me what I did for a living, I’d have said, “I’m an iOS developer.”

I’d still say that today. It’s where I have the most experience and where I draw many of my instincts for solving unfamiliar problems.

What’s changed is how soon I’m willing to start. If I want to build a website, try writing a backend service or test an idea for an AI product, I’m happy to get my hands dirty early.

I can build the smallest useful piece, see where it works and where I get stuck, then go back to the docs and the code with specific questions. Some fundamentals only stuck with me after I got them wrong the first time.

I’d like to grow into a developer who can spot a problem, design a product around it and see it through to launch.

## 08. Where that leaves me

I still worry about what AI will do to programming careers. I don’t know what software development will look like in five years or how much some of my hard-earned experience will be worth then.

For now, I have this blog. My unfamiliarity with frontend development could easily have kept it on a list of ideas indefinitely.

It has its rough edges. The right Command key comes to mind. But the site is live, and I get to keep making it better.

I used to worry about the programming languages I didn’t know.

These days I worry more about running out of ideas worth building.

**When AI writes my code, I hope my edge is knowing what to build, why it matters and how to do it well.**

---

*Written after many, many conversations with AI.*
