---
title: How I Built a Personal Blog from Scratch with AI as an iOS Developer
date: 2026-12-23
description: How a question about hosting a portfolio on a VPS led me through a cosmic homepage, a 3D piano keyboard, and a publishing workflow I can live with.
category: Development
tags: [AI, iOS, VitePress, Three.js]
draft: false
---

# How I Built a Personal Blog from Scratch with AI as an iOS Developer

One evening while working on this blog, I pressed Tab, heard a piano note, and watched the browser highlight my latest article.

I’d only wanted the keyboard on the homepage to play a sound. The browser had done exactly what it was supposed to do, too. It moved focus to the next link.

A few iterations earlier, I’d been asking an AI assistant why an astronaut walked so awkwardly. Scroll further back through the conversation and my first request barely had anything to do with frontend development.

> I want to host a portfolio website on my VPS.

It was quite a detour from there to the page you’re reading.

## 01. I already had a server. The blog never needed it.

I’m an iOS developer. One reason I wanted a site was practical. A line on my résumé could say I’d been responsible for a feature. It couldn’t tell an interviewer what went wrong, which approaches I tried, or why I abandoned a couple of them.

I wanted a permanent home for those details and a place to show my projects.

I had a VPS running Ubuntu 24 with OpenVPN on it. I had a domain, too, although I was already using it elsewhere. While asking the assistant whether I needed another domain, I was mentally working through my setup checklist. Install Git. Configure Nginx. Set up HTTPS.

Then we started talking about how I’d publish the next article. I could write in Markdown and generate the project pages ahead of time. All I really needed was somewhere to serve static files.

I left my existing blog and domain alone, created a separate [dev-blog repository](https://github.com/yy-otto/dev-blog), and put the new site on GitHub Pages. The VPS kept doing its original job.

## 02. A template got me started. I still had to find the design.

I began with Hugo and Blowfish. The page was up and running in no time. My first reaction was, “Why does it feel so empty?”

![The default Blowfish homepage with a pufferfish logo and placeholder author details](/images/build-blog/blowfish.webp)

*The earliest local Blowfish page I kept, complete with the template’s placeholder author.*

I looked at [Justin3go](https://justin3go.com/) and [Katon](https://hellokaton.me/). I also tried Astro with a sparse layout and a 3D object on the right. Gradually I figured out what I wanted. Someone should be able to remember one detail about the homepage, then open an article and read in peace.

I settled on a prerelease of VitePress 2.0. Its default theme already had navigation, light and dark modes, local search, and a comfortable Markdown reading layout. That left me free to concentrate on the homepage, the project showcase, and the article index.

## 03. The homepage I kept throwing away

The first brief was simple. Make it feel futuristic. We filled the screen with a nebula, shooting stars, and an astronaut. We called the experiment CHRONOS.

![An astronaut against a blue nebula beside the words Beyond the Known](/images/build-blog/chronos.webp)

*The saved CHRONOS prototype, reopened for this article. A still image spares you the walk cycle.*

Here’s how my feedback evolved, translated from our conversation.

> The astronaut’s trajectory still looks strange. Just have them walk.
>
> Have them walk off into the distance.
>
> The walk still looks unnatural. And that black menu bar at the bottom is ugly. Get rid of it.

Eventually the writing, projects, and about pages all had animated nebulae too. As soon as the pages finally matched, I started wondering whether anyone opening a blog post needed to travel through space again.

We tried a “Question Switchboard” and a “Project Observatory” where visitors could drag the projects around. My interest in the space theme faded. The one thing I kept asking for was the ability to grab an object and turn it around.

That was the biggest benefit of prototyping with AI. I could try an idea long enough to find out I didn’t want it. If I’d only seen a mockup, I might still think an astronaut walking into the distance was a great idea.

## 04. One keyboard survived

For a while, the right side of the minimalist homepage was a small gallery. Visitors could switch between liquid metal, a city built from GitHub contributions, a sculptural loop, and a mechanical keyboard. A row of buttons sat underneath.

![Early liquid metal, contribution city, and three-row keyboard models side by side](/images/build-blog/models.webp)

*I rendered these three models together with new lighting using the original Three.js code. The keyboard on the right had just three rows of letters.*

My final instruction was fairly blunt.

> Keep the mechanical keyboard. Remove the menus underneath. Make the keyboard look more realistic, and give it sound if possible.

Put a keyboard on a developer’s desk and people know what to do with it. Once the buttons disappeared, the keys themselves felt more inviting.

![The light homepage with an introduction on the left and a mechanical keyboard on the right](/images/build-blog/light.webp)

![The dark homepage with ivory keycaps and blue accent keys](/images/build-blog/dark.webp)

*The current homepage in both themes. The keyboard uses the same model in each.*

## 05. Finding my bearings in Three.js

When I pick up a framework, I like to find a few familiar landmarks.

| A concept I know from iOS | How I approached it here |
| --- | --- |
| UIView hierarchy | Put the case, plate, and keycaps in a Group so they rotate together. |
| Hit testing | Cast a ray through the pointer position to find the keycap it intersects. |
| CADisplayLink | Use requestAnimationFrame to update key travel and lighting over time. |

The analogies only go so far. In UIKit I’m used to working in a view’s coordinate system. Here I had to convert the pointer position into normalized device coordinates relative to the canvas, then use the camera to work out which 3D object I’d hit.

The starting point for a keycap is short enough to fit in a few lines.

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

Five rows of rounded boxes still looked like toy bricks. The details that helped were a narrower top on each cap, slight changes in tilt between rows, realistic widths for the longer keys, and a dark plate visible through the gaps.

I caught another detail by looking down at my Mac. There was an extra key to the right of the space bar on screen. We ended up defining separate bottom rows for Mac and Windows, with distinct mappings for the two Command keys.

## 06. Making light spread from a keystroke

At first, a cool blue glow swept slowly across the keyboard. Then I asked, “Can the light spread out from the key I press, like ripples on water?”

![A blue ring travels through the gaps around the G key and fades](/images/build-blog/ripple.webp)

*A silent capture of the running keyboard. Visit the [homepage](/en/) and click a key to hear it.*

Each keystroke stores a center point and a timestamp. The shader measures how far a point on the keyboard is from that center and compares it with the growing radius of the wave. The closer the two distances are, the brighter the light.

Here’s a simplified version of the main wave. Both positions are local to the keyboard, so the ripple turns with it as you drag.

~~~glsl
float distanceToKey = length(pt.xz - keyPosition);
float offset = distanceToKey - elapsedTime * 9.5;
float crest = 1.0 - smoothstep(0.035, 0.54, abs(offset));
float fade = 1.0 - smoothstep(0.18, 1.65, elapsedTime);
totalEmissiveRadiance += vec3(0.08, 0.78, 1.5) * crest * fade;
~~~

The full version adds a fainter trailing wave and keeps up to eight ripples active at once. Play several keys quickly and the rings meet in the gaps.

The sound went through a few revisions too. First came a mechanical click. Then every key played the same piano note, which got old quickly. The current version plays a single piano sample through the Web Audio API at different playback rates. Consecutive keys in row order are a semitone apart.

It’s a small download, and you can hear the trade-off. High notes play faster and decay sooner. Low notes stretch out. For a little instrument on a blog homepage, I’m happy with that compromise.

## 07. The trouble with Tab

Back to that first keystroke. My initial bug report was “There’s a border around the keyboard.” The assistant changed the focus styling. On the next pass, we removed `tabindex` from the canvas. The border went away, but focus landed on the article link below it.

That was when I finally described the behavior I actually wanted. While someone is playing, Tab is an instrument key. The rest of the time, it should help them navigate the site.

We added a small piece of state. Here’s the core idea, with `canvas` referring to the keyboard.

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

After a click on the keyboard, pressing Tab on its own plays the key. Escape, a click elsewhere, or Shift + Tab takes you out of play mode. The full implementation also handles input fields and the browser window losing focus.

We pressed Tab three times in a row. Focus never landed on the article. After Escape, the next Tab resumed normal navigation.

It reminded me of the first responder on iOS. Different stack, familiar question: **who should handle this input right now, and when should the system take over again?**

## 08. How many files should the next post take?

Originally, writing a post also meant editing the article index. The homepage had hardcoded links, too. A link to my scrolling star field was still sitting under “Latest” long after the space theme was gone.

I wanted to maintain only the articles themselves. We made the build scan both language directories and read each Markdown file’s date, category, tags, and draft status.

~~~text
docs/
  posts/                 Chinese posts
  en/posts/              English posts
  public/images/         Article images
  .vitepress/
    catalog.mts          Post index and RSS
    theme/               Homepage, keyboard, and filters
scripts/
  new-post.mjs           Create a draft
  test-blog.mjs          Test the publishing workflow
~~~

Here’s how I can start an English post today.

~~~bash
pnpm post my-next-post "My next development note" en
~~~

The script creates a draft. Here’s an excerpt from this article’s frontmatter when it’s ready to publish.

~~~yaml
---
title: How I Built a Personal Blog from Scratch with AI as an iOS Developer
date: 2026-12-23
category: Development
tags: [AI, iOS, VitePress, Three.js]
draft: false
---
~~~

The homepage shows the latest three posts. The writing page groups articles by month and lets readers filter by category and tag. Matching file paths pair the two translations. If a translation is missing, the language switcher opens the other language’s article index. Each language has its own RSS feed.

One detail worth remembering: `draft: true` excludes a post from the published site. A source file committed to a public repository is still public. Private drafts stay on my machine.

## 09. Publishing with a regular Git commit

I was already used to automated builds from iOS development. I wanted the same routine for the blog. Check the changes locally and let GitHub Actions handle deployment.

~~~bash
pnpm test:blog
pnpm docs:build
git add docs/en/posts/my-next-post.md
git commit -m "Publish my next development note"
git push origin main
~~~

The test script creates temporary posts to check homepage ordering, draft exclusion, translation links, and RSS. A push to main triggers GitHub Actions to install dependencies, build the VitePress site, and send the static files to GitHub Pages.

![GitHub CLI reports an 18-second build and a 9-second deployment for the previous article](/images/build-blog/deploy.webp)

*An excerpt from the GitHub CLI output for the [previous article’s deployment](https://github.com/yy-otto/dev-blog/actions/runs/51353161429).*

I started out planning to install Git on a VPS. Now a push publishes the site. The real savings come every time I write another post.

## 10. What did AI do, and what did I do?

The assistant built prototypes, wrote Vue components and shaders, configured deployment, and helped edit and translate this article. I spent a lot of time trying things, removing features, and describing problems for a second or third time.

“Remove the border” and “Don’t let Tab select the next article while I’m playing” sound like two descriptions of the same annoyance. They led to changes in entirely different parts of the code.

Some problems remain open. On my Mac, clicking the right Command key on screen plays a sound. Pressing the physical key produces neither sound nor a ripple. We tried several key mappings and a fallback on key release. We still haven’t established where the event gets lost. I decided to leave that one open and move on to the parts of the site that affect everyday writing.

## 11. Do I still need to learn frontend development?

Before I started, I told the assistant something along these lines.

> iOS development is the only thing I know how to do. I suspect most other kinds of development are pretty similar.

I’d revise both halves of that statement now.

My experience with state, object hierarchies, event handling, and performance carried over. I still had to learn why browsers move focus, how a ray intersects a tilted keycap, and how to get image paths right when the site lives under a subdirectory.

What changed was the order in which I could learn. I could start with something I wanted to make, see a problem on screen, and then dig into the mechanism behind it.

I set out to find a place for my writing and projects. I ended up spending a surprising amount of time thinking about the angle of a virtual keycap and where the light should go when I pressed it.

No product manager asked me to put a piano on my blog. I just wanted to press a key and see what happened.

That might be my favorite thing about personal projects.

---

[Source code](https://github.com/yy-otto/dev-blog) · [Play the keyboard](/en/) · [Previous post: AI-Assisted iOS Development](./ai-assisted-ios-development.md)
