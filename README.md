# FreshShresh News

A news reader that pulls live headlines from publisher RSS feeds. Pick a
country, category or language, or search for a word — the accordion updates in
place.

**Live:** <https://freshshreshnews.web.app>

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Desktop](docs/screenshots/desktop.png) | ![Mobile](docs/screenshots/mobile.png) |

The layout is responsive from 360px up. The navbar carries eleven links, so it
collapses to a menu below 1200px rather than Bootstrap's default 992 — at 1024
the links alone take 683px of an 835px row and push the search field past the
viewport.

## How it works

The whole app is static files. There is no server, no API key and no build
step.

```
browser  →  rss2json  →  publisher RSS feed
```

Most publishers do not send `access-control-allow-origin`, so a browser cannot
read their feeds directly. Each feed is routed through
[rss2json](https://rss2json.com), a free public RSS-to-JSON service that
reflects the caller's `Origin` and returns the article image alongside the
text. If it is ever unreachable, the app falls back to Google News RSS through
the same service — that feed carries no photos, so those cards show the source
name instead of a thumbnail.

96 publisher feeds are registered across 30 country editions and nine
categories. A request fans out to up to eight feeds in parallel, merges the
results, drops duplicate headlines and sorts newest first.

## Features

- Country tabs: India, United States, Australia, Netherlands, Switzerland
- Language tabs: Hindi, English
- Category dropdown: General, Business, Technology, Sports, Entertainment,
  Health, Science, Nation, World
- Country dropdown: 30 editions
- Search by keyword
- Live date in the navbar
- Article photos where the publisher supplies one

## Project layout

```
index.html        markup and Bootstrap layout
style.css         the original styling
Js/feed.js        data layer — fetches and normalises the articles
Js/app2.js        UI controller — tabs, dropdowns, search, accordion rendering
firebase.json     Firebase Hosting config
```

## Deploying

```bash
firebase deploy --only hosting --project freshshreshnews
```

## Running locally

Any static server works, because there is nothing to proxy:

```bash
npx serve .
# open http://localhost:3000
```

## Notes

- Headlines are the publishers' own selection for the chosen edition.
- The "Within a Week" control is kept for parity with the original UI; the
  feeds do not expose a date range, so the newest stories are shown.
- A past year is served by Google News search, because publisher feeds only
  carry the last few days.

## License

MIT — see [LICENSE](LICENSE).
