# Warhammer 40K Beginner's Lore Guide (CSE 134B HW6)
 
A beginner-friendly guide to the lore of Warhammer 40,000, built with **Eleventy**.
 
- **Deployed site:** TODO-URL/
- **Collection index:** TODO-URL/factions/
- **Web Component page:** TODO-URL/factions/orks/ (the component is on every faction page)
 
## Build and Preview
 
Tested with **Node v26.15.0**.
 
- Install dependencies: `npm ci`
- Build: `npm run build` (output goes to `_site/`)
- Preview: `npm run start`, then open http://localhost:8080/
 
**Output folder:** `_site/`
 
**Hosting:** build command `npm run build`, output folder `_site`. All links are root-relative, and no host domain is hard-coded.
 
## Project Structure
 
| File | Purpose |
|---|---|
| `eleventy.config.js` | Eleventy config: input `src`, output `_site`, passthrough copies |
| `src/_includes/layouts/base.njk` | Shared layout used by every page (head, header, main, footer) |
| `src/_includes/header.html` | Shared header and navigation |
| `src/_includes/footer.html` | Shared footer |
| `src/index.html`, `src/contact.html`, `src/experiments.html` | Home, Contact, and Experiments pages |
| `src/factions/*.md` | Collection source: one Markdown file per faction |
| `src/factions/factions.json` | Gives every faction the same layout, URL pattern, tag, and script |
| `src/factions.njk` | Collection index at `/factions/` |
| `src/_includes/layouts/faction.njk` | Shared template for every faction detail page |
| `src/faction-archive.js` | Web Component `<faction-archive>` and its page control |
| `src/theme.js` | Light/dark theme switch, saved in `localStorage` (from HW4) |
| `src/form.js` | Contact form enhancement: live error list and character counter (from HW4) |
| `src/vox-transmission.js`, `src/experiments.js` | Scripts for the Experiments page only |
| `src/styles.css` | Site-wide styles, both themes, and component styles |
 
**Contact:** `/contact/` is one form that works with plain HTML validation. With JavaScript on, `form.js` adds a live error list and a character counter. This replaces the separate no-JS and with-JS pages from HW4.
 
**Experiments:** `/experiments/` is a clearly labeled page for earlier demos that aren't part of the guide: the HW5 vox component, audio, video, canvas, template, MathML, and SVG. Each one explains what it demonstrates. Unrelated exercises from earlier homework were removed.
 
## Rebuild Checks
 
### Part 1: Shared layout
`src/_includes/header.html` and `src/_includes/footer.html` are included by `src/_includes/layouts/base.njk`, which every page uses. Editing the footer text and rebuilding changes it on every page:
- TODO-URL/
- TODO-URL/factions/
- TODO-URL/factions/orks/
- TODO-URL/contact/
- TODO-URL/experiments/
 
### Part 2: Collection
**Source:** `src/factions/*.md`. Each file has `title`, `summary`, `allegiance`, and `topic` in its front matter.
 
I started with Space Marines and Orks, then added **Necrons** by creating `src/factions/necrons.md` only, without editing any template. After rebuilding, Necrons appeared on the index and got its own page:
- Index: TODO-URL/factions/
- New detail page: TODO-URL/factions/necrons/
 
---
 
## Portfolio Walkthrough
 
### 1. Visitor Task and Design Decisions
 
**Who it's for:** people who are curious about Warhammer 40K but don't know the lore yet.
 
**Task:** pick a faction, learn the basics, and find where to read more about it.
 
**Route:** from the homepage, the visitor clicks **Factions** in the nav and lands on `/factions/`, which lists every faction with a summary. They click a faction, for example **Orks**, to open `/factions/orks/`. There they read *Who They Are*, *Why a Beginner Might Like Them*, and *Where to Start*. At the bottom is **Further Reading**, which lists live Wikipedia articles about that faction. They can press **Show more results** to see 6 instead of 3, then open any article.
 
**Why the component is there:** it sits at the end of each faction guide, which is when a visitor has finished my short summary and wants more depth on that specific faction. Each page passes its own `topic` from front matter, so the results always match the faction being read. On the homepage it would have no faction to search for.
 
**Files:** shared layout is `base.njk`, `header.html`, and `footer.html`. Page content is `src/factions/*.md` with the `faction.njk` template. The component is `src/faction-archive.js`, styled in `src/styles.css`.
 
**Build time vs. browser:** at build time, Eleventy turns each Markdown file into a full HTML page. That page includes the guide text, the nav, and a `<faction-archive topic="..." count="3">` element that already contains a fallback link to a Wikipedia search. Eleventy also builds the index from the same front matter.
 
In the browser, `faction-archive.js` does three things:
1. Restores the saved `count` from `localStorage`.
2. Defines the element.
3. Fetches articles from the Wikipedia API and renders them with `createElement` and `textContent`.
 
Pressing **Show more results** changes the observed `count` attribute. `attributeChangedCallback` then fetches again without reloading the page, and the choice is saved.
 
### 2. Testing and Failure Recovery
 
- **Success:** the status showed "Searching the archive..." and then "Showing 3 articles from Wikipedia." with linked titles and short summaries. Pressing **Show more results** with the keyboard loaded 6. After refreshing, it still showed 6, and the button said "Show fewer results."
- **Blocked:** I blocked the `api.php` request in DevTools and pressed **Reload results**. A red dashed box said "The archive could not be reached. Check your connection and press 'Try again'." and the button changed to **Try again**. While still blocked, Try again showed the same error.
- **Unblocked and retried:** after removing the block, pressing **Try again** loaded the articles without reloading the page.
- **JavaScript disabled:** the nav, the faction index, and every faction page's text and links still worked. The component area showed the fallback link "Search Wikipedia for Orks articles," which worked. The Show more button stayed hidden because it does nothing without JS.
 
**Code:**
- `load()` in `src/faction-archive.js` handles the loading message, the `response.ok` check, the `catch` that shows the error and the "Try again" label, and rendering with `textContent`.
- The fallback is the `<p class="archive-fallback">` link inside `<faction-archive>` in `src/_includes/layouts/faction.njk`.
 
### 3. Technical Explanation: B. Fetch and Error Handling
 
`fetch()` only rejects when the request can't complete at all, such as a network failure or a blocked request. A 404 or 500 is still a completed HTTP response, so `fetch()` resolves with `response.ok` set to `false`, and `catch` never runs on its own.
 
My component checks for this right after the request in `load()`:
 
```js
const response = await fetch(url);
if (!response.ok) {
	throw new Error("HTTP status " + response.status);
}
```
 
Throwing sends HTTP errors to the same `catch` block as network failures. Either way, the visitor sees the red "The archive could not be reached..." message and a **Try again** button. A response with the wrong shape is handled the same way, because the code throws if `pages` isn't an array.
 
### 4. Changed Requirement: A. The API Is Frequently Unavailable
 
**Design:** visitors should still get useful reading links when Wikipedia is down, and they should be able to tell whether the links are live or saved.
 
**Approach:**
- In `src/faction-archive.js`, after a successful load, save the results to `localStorage` under a key for each topic and count, together with a timestamp.
- When a request fails, render the saved results with a status like "Showing saved results from 3 hours ago. The archive is unreachable right now," and keep the **Try again** button.
- If nothing is saved, show the current error and the fallback link.
 
**For visitors and maintainers:** visitors see fewer empty boxes and a clear label saying whether the results are saved or live. Maintainers add a small amount of cache code.
 
**Tradeoffs:**
- Cached results can be out of date, so the page has to show how old they are.
- `localStorage` space is limited, so old entries should be dropped after about a week.
 
**Testing:**
1. Load a faction page.
2. Block `api.php` and reload. The saved results should appear with their age.
3. Clear storage and reload while still blocked. The error and fallback link should appear.
4. Unblock and press Try again. The live results should return and the cache should update.
 
### 5. Evaluate an AI Code Review
 
**Excerpt reviewed:** the page-control code at the bottom of `src/faction-archive.js` (`readCount`, `saveCount`, and the toggle click handler).
 
![AI code review](docs/ai-review.png)
 
**What the AI recommended:** TODO
 
**Code that supports or contradicts it:** TODO
 
**Decision (adopt / revise / reject) and why:** TODO
 
**What I'd test before changing it:** re-run the Show more → refresh check, and run `localStorage.getItem("archive-count")` in the Console to confirm the value is saved. Also re-run the blocked → retry check.