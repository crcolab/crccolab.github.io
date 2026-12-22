# CLAUDE.md

Guidance for Claude Code when working in this repo.

## What this is

Static site for **Cyborg Resilience Co-lab (CRC)** at `crcolab.art`. Plain HTML/CSS/JS
plus Jekyll (built by GitHub Pages on push from `main`) for the content sections
(`/news/`, `/events/`, `/records/`, `/ideas/`, `/team/`), their item pages, Atom feeds, and sitemap.

## Layout

- `index.html`, `styles.css`, `script.js` — landing page
- `animations/` — vanilla JS modules: `cyborg-glitch.js`, `surveillance-hud.js`
- `events/<slug>/` — self-contained event sub-pages with their own `index.html` + `styles.css`
- `assets/` — shared images / SVGs / video
- `_news/`, `_events/`, `_records/`, `_ideas/` — content collections, one Markdown file per item
  (front-matter: `title`, `date`, `category`, `summary`, optional `image` (with
  `image_width`/`image_height`, its pixel size measured from the file, so the hero
  reserves its space before it loads; a `.webp` with the same basename next to it is
  served automatically through `<picture>`, and `image_webp` points at one stored
  elsewhere),
  `source`/`external_url` for media, `start_date`/`end_date`/`location_name` for
  events, `signup_url` for sign-up buttons at the top, middle and bottom of the post, labelled with the event date (never "register now", so it stays true
  after the event; `_includes/event-date-text.html` builds the date from `start_date`/`end_date`) (plus optional JSON-LD `event_type` such as `ExhibitionEvent`,
  `location_address` {street_address, locality, region, postal_code, country},
  `location_url`, `super_event` {name, url, start_date, end_date, location_name,
  location_address, description, organizer {name, url}, image (else the page's), performers
  (else the page's), price, price_currency} — emitted only with `start_date`
  and `location_name`, since Google validates it as an Event of its own (it flags a missing
  description, organizer, image, performer or offers; a built-site test requires them) — `creators` — a list of
  {name, slug} with slug matching `_team/<slug>.md` — `performers` (speakers or facilitators,
  a list of {name, slug, type, url}, type defaulting to Person; else the creators are used) and
  `price` (0 when free, with `price_currency` defaulting to TWD; emitted as an Offer pointing at
  `signup_url`, else the post), and `organizer` {name, url} when someone other than CRC ran the event (else CRC), or `organizers`, a list of {name, url}, for several co-hosts. A built-site test requires every Event to carry performer and offers), `link` to point listings at another URL; all collections also accept the
  SEO keys `tags` (list, becomes keywords/`article:tag`; a tag naming a `_data/glossary.yml` term also
  lists the post on that topic page, see `topics/` below), `og_image` (social-card
  fallback after `image`), `og_title`/`og_description` (social-card copy for
  `og:*`/`twitter:*`, else the title and summary; the site name is appended to
  the title automatically, so keep it out of both), `image_alt` (alt text for the `image`/`og_image`/`photo`
  actually served — ignored when the page falls back to the site-wide cover, which
  carries its own fixed alt) and `last_modified_at` (else the item date);
  `_records/` items with `external_url` also emit it as JSON-LD `isBasedOn`;
  `_ideas/` and `_pub/` additionally support
  `author`, `author_slug` (must match a `_team/<slug>.md` when set), `draft`,
  `canonical_url`, `download_url` (a PDF; adds download buttons above and below the body and
  JSON-LD `associatedMedia`) with optional `download_name` (saved filename) and `download_size`,
  `license` (URL, JSON-LD `license`), `authors` (list of {name, slug} for several JSON-LD
  Person authors; `author` stays the byline text), `fulltext` (an `_includes/` path to Markdown,
  rendered as a collapsed 閱讀手冊全文 section under the body, so the page carries the PDF's text; `fulltext_kind: slides` relabels it 閱讀投影片文字 for a deck, and `fulltext_lang` (e.g. `en`) marks its language when it differs from the page's), plus JSON-LD `about`, `mentions` and `citations` — each a list of
  strings or `{name, url}` mappings, entries without a name are dropped; `mentions`
  entries may set `type` (default `Organization`), `citations` entries a `publisher`
  and may use `title` in place of `name`)
- `_team/` — member profiles (front-matter: `name`, `role`, optional
  `job_title` (occupation for the Person JSON-LD `jobTitle` only, not shown; else `role`),
  `alternate_name` (the name in the other locale, JSON-LD `alternateName`), `bio_short`, `photo` (with `photo_width`/`photo_height`, its pixel size), `photo_hud_target` (must match a landing-page
  `data-member-id`), `links` (email/github/mastodon/orcid/homepage), `featured`)
- `_layouts/`, `_includes/` — Jekyll templates (item pages, section indexes, SEO head, Atom entries)
- `news/`, `events/`, `records/` — section index pages + per-section `feed.xml`
- `ideas/` — section index + per-section `feed.xml`
- `ideas/household-digital-go-bag/` — prebuilt Vite app from the `DTL-aug-site-lite` repo
  (built with `VITE_BASE=/ideas/household-digital-go-bag/`; its build writes each route's
  title, description, canonical, hreflang and JSON-LD). Its `index.html` lives in `_layouts/household-digital-go-bag.html`
  and its `en/index.html` in `_layouts/household-digital-go-bag-en.html` (both wrapped in
  `{% raw %}`) so the `_ideas` and `_ideas_en` items can own those routes; everything else in
  `dist/` except `index.html`/`404.html` goes in this folder. To update, rebuild and replace
  all three, deleting the old hashed `assets/`. The app serves its English under its own
  `/en/` (`/ideas/household-digital-go-bag/en/`), so the `_ideas_en` item's permalink is there,
  the one exception to the `/en/` prefix; `en/ideas/household-digital-go-bag/` redirects to it.
  Its build still requests Noto Sans TC from Google Fonts until upstream drops it; after a
  rebuild, strip `family=Noto+Sans+TC:…&` from the font URLs (a typography test enforces this).
  Its hero WebP lives at `/assets/2026-AUG-30-household-digital-go-bag.webp` (the items'
  `image_webp`), outside this folder so a rebuild can't delete it; if a rebuild changes
  `og-image.png`, regenerate that WebP from it.
- `_pub/`, `_pub_en/` — publications (shown as 著作 / Publications): handbooks and guides CRC
  publishes, rendered with the `idea` layout and taking the `_ideas` keys. Unlike the other
  collections the URL drops the filename date (`/pub/:slug/`), so `2026-12-05-cso-gobag.md` is
  `/pub/cso-gobag/`, the page the `qr.crcolab.art/cso-gobag/` QR code redirects to; keep that
  slug stable. The PDF itself sits in `pub/cso-gobag/`. `pub/`, `en/pub/` hold the section
  index and feed; the landing-page nav links there (著作 / Publications), and the homepage shows
  its latest three in a fifth block after 提點子 (the `pub` key of `api/latest.json`)
- `pub/net-resil-report-2026/`, `en/pub/net-resil-report-2026/` — the network resilience report's
  introduction and dependency map, ported by hand from the index pages of the reader in the private
  `network-resilience-report` repo: no reader header or Help layer, links to report pages not published here
  become plain text, no section signs (§), plus our SEO tags and the GitHub-issue card. Both share the zh
  folder's `assets/`; the zh page is a newer build with its own `reader.zh-TW.css` and
  `surface-data.zh-TW.json`. 閱讀報告全文 opens `/pub/net-resil-report-2026/pdf/`, an in-page preview that never
  downloads by itself: Mozilla's PDF.js viewer 6.5.438 (`pdfjs/`, vendored and trimmed) set up in `pdf/preview.js`.
  To update the report, replace `taiwan-internet-resilience-playbook.pdf` and keep the name
- `team/` — machine-readable member index (no Atom feed; team is not time-series)
- `api/latest.json` — Liquid-generated JSON the homepage fetches for its latest-3 blocks
- `api/openapi.json` — hand-written OpenAPI description of `api/latest.json`; keep its
  `required` sections in step with what `latest.json` emits (a built-site test checks)
- `.well-known/api-catalog` — RFC 9727 linkset pointing at `api/latest.json` and its OpenAPI
  description (`_config.yml` `include`s the dot-folder). GitHub Pages can't set headers, so the
  homepage `Link` header and this file's `application/linkset+json` type come from Cloudflare
  Response Header Transform Rules on the `crcolab.art` zone, not from the repo
- `qr-robots.txt` — the robots.txt of `qr.crcolab.art`, a QR-code redirect host that lives only in
  Cloudflare: a proxied `AAAA qr → 100::` record plus Redirect Rules (one 302 per code, e.g.
  `/cso-gobag/` → `/pub/cso-gobag/?utm_source=qr&utm_medium=print&utm_campaign=cso-gobag`, then
  `/robots.txt` → this file, then a catch-all to `/`; codes from one print run share a `utm_campaign`
  and differ by `utm_content`, and off-site targets get no UTM tags). Scans are counted in Cloudflare HTTP Traffic
  analytics filtered to that host; it disallows all crawlers so the counts stay people
- `redirects/` — moved pages, since GitHub Pages can't send a 301: one file per old URL with `layout: redirect`,
  `redirect_to` (may carry a `#section`), `permalink` (the old URL) and `sitemap: false`
- `sections.css` — shared styles for section pages (loads after `styles.css`)
- `topics/`, `en/topics/` — topic pages, CRC's keyword hub, all from `_data/glossary.yml`. `/topics/` is
  the overview (`_layouts/topics.html`: each term's definition and article count, then an FAQ, with
  DefinedTermSet + FAQPage JSON-LD); `/topics/<id>/` is one term (`_layouts/topic.html`: definition,
  sourced Taiwan context, every post tagged with it, CollectionPage JSON-LD), from a stub that sets only
  `layout`, `section: topics`, `topic_id`, `locale` and `permalink`; `head-seo.html` takes its title and
  description from the data. A post tag matching a term's `names` lists the post on that topic page
  (`_includes/topic-articles.html`), adds a DefinedTerm to its JSON-LD `about`
  (`_includes/glossary-about-json.html`) and a 相關主題 link (`_includes/topic-links.html`). Every post
  should carry at least one topic. A new term needs both stubs; the homepage Organization `knowsAbout`
  lists the terms (hand-written JSON, keep it in step). Bump the overview pages' `last_modified_at`
  when a term changes

## Internal files

Agent skills (including `publish-article`), Superpowers plans and specs, and agent state live in
the private repo `paulpengtw/crccolab-internal`, not here. Clone it next to this checkout and run
its `link.sh`, which symlinks `.claude/skills/*`, `.agents/`, `docs/`, `.superpowers/`, `.impeccable/`
and `skills-lock.json` into place; `.gitignore` keeps them out of this public repo. Commit changes
to those files in the private repo.

## Design system (must match across pages)

| Token       | Value       |
|-------------|-------------|
| `--lime`    | `#c1ff72`   |
| `--purple`  | `#5e17eb`   |
| `--ink`     | `#1a2123`   |
| `--bg-blue` | `#7b87f3`   |
| `--max`     | `1100px`    |
| `--radius`  | `18px`      |

The landing page's `styles.css` is the source of truth for tokens on generated
section pages too (`--crc-purple:#46288B`, `--crc-lime:#B7D32D`, Funnel Display);
the table above applies to the older event sub-pages.

Fonts: Funnel Display (UI) and Press Start 2P (pixel accents) from Google Fonts; body/zh text uses system CJK fonts (`--font-body` in `styles.css` — PingFang TC, Microsoft JhengHei, Noto Sans CJK TC). Do not add Noto Sans TC back as a web font: every page needed ~1 MB of its subsets. The readable hierarchy is 18px body, 16px supporting text, and 14px labels.

Locale pattern: paired single-language static locales, with `zh-Hant` at existing routes and `en-US` under `/en/`. Headings are purple on white/lime and white on blue/purple bands. Section bands alternate white → blue → purple.

## Conventions

- **No local build tooling beyond Jekyll-on-Pages.** GitHub Pages runs Jekyll on push;
  don't introduce bundlers, npm, or frameworks. `Gemfile` (github-pages gem) exists
  only for local preview; `_site/` and `Gemfile.lock` stay gitignored.
- **Which section:** `_events/` holds one post per event with its whole lifecycle in that post: sign-up, then recap
  (`{: #recap}`), slides (`{: #slides}`) and links to coverage (`{: #coverage}`). Don't make separate posts for sign-ups,
  recaps or decks, because they bury the sign-up; send people to `/events/<slug>/#slides`. `_records/` (shown as 媒體報導 /
  Media) is outside media coverage only. `_news/` is announcements not tied to one event. `_ideas/` is essays and guides.
  An `_events/` post with no `location_name` (a talk at someone else's event) emits Article, not Event, JSON-LD.
- **Adding a content item:** drop a Markdown file in `_news/`/`_events/`/`_records/`
  named `YYYY-MM-DD-slug.md` — indexes, feeds, sitemap, and homepage JSON update
  automatically on build. No registration file to edit.
- **Date convention for `_records/`:** use the date CRC engaged with / shared the
  coverage, not the source article's original publish date. Keeps the records
  timeline consistent with CRC's actual activity. Same for `_news/` (announcement date).
  `_events/` uses the event's `start_date`, unless an upcoming event's post carries its release date as `date`; set
  `start_date` too and the post shows an event-date chip (活動 DEC 5) beside it.
- **Asset paths:** use root-absolute (`/assets/cube.svg`, `/favicon.png`) so they resolve from any sub-page.
- **Body images:** give each Markdown image its pixel size with a kramdown attribute list,
  `![alt](/assets/x.jpg){: width="1254" height="1254"}`, so it reserves its space; a
  `.webp` with the same basename next to it is served automatically through `<picture>`.
- **Sub-pages:** put under `events/<slug>/` with their own `index.html` + `styles.css`. Reuse the design tokens above; deviate only when the layout demands it (e.g. schedule cards).
- **Top bar on sub-pages:** sticky, with a `←` back-link to `/` and a breadcrumb in mono.
- **Crawlers:** `robots.txt` allows everything and names each answer-engine crawler, search
  engine and archiver from its operator's own docs (else Cloudflare Radar's bot directory),
  grouped as search / user-triggered / training / archives; a built-site test pins the list.
  Tokens must be valid RFC 9309 product tokens (no spaces), so names like "Anchor Browser" go
  unnamed and fall under `*`. Page chrome that shouldn't be quoted (locale prompt, cookie notice, decorative HUD text)
  carries `data-nosnippet` on a `div`/`span`/`section`, the elements Google honours it on.
- **External CTAs** (e.g. registration forms): `target="_blank" rel="noopener"`.
- **Footer year:** `<span id="y"></span>` filled by inline script — keep that pattern.
- **Homepage news blocks:** built into `index.html` by `_includes/home-latest.html` (so crawlers and
  AI fetchers that run no JavaScript can follow them), then re-rendered by `script.js` from
  `/api/latest.json`; keep the two markups in step, and don't hard-code items into `index.html`.
- **Page titles:** `<title>` is the page title plus `｜Cyborg Resilience Co-lab` when the
  result is at most 60 wide (CJK and fullwidth characters count 2, everything else 1);
  otherwise the title plus `｜CRC` if that fits in 60; otherwise the title alone. Both
  locales follow it. `og:title`/`twitter:title` always keep the full suffix. The rule
  lives in `_includes/page-title.html`; `tests/fixtures/title-suffix.html` pins both
  sides of each threshold.

## Local preview

```sh
bundle exec jekyll serve   # full site incl. generated sections (http://127.0.0.1:4000)
python3 -m http.server 8000  # static-only work (landing page, event sub-pages)
```
Needs Ruby 3.3 (see .ruby-version) — Ruby 3.4+ breaks the github-pages gem (removed csv default gem). On macOS: brew install ruby@3.3.

## Locales

- Existing routes are `zh-Hant`; the static `en-US` mirror lives under `/en/`.
- Add paired content with the same filename to `_news`/`_news_en`, `_events`/`_events_en`, `_records`/`_records_en`, `_ideas`/`_ideas_en`, `_pub`/`_pub_en`, or `_team`/`_team_en`.
- Keep shared dates, categories, source URLs, external URLs, and image paths identical.
- Translate the full title, summary, body, headings, image alt text, and link labels; do not use runtime or machine translation.
- `/events/hackathon-2026/` is the only translation exception and must not receive an `/en/` duplicate.
- Preview locale work with Jekyll because locale pages use Liquid; `python3 -m http.server` is not sufficient.
- All user-visible shell copy lives in `_data/i18n.yml`, including the SEO card labels
  (`seo.author_label` / `seo.topics_label`, rendered into `twitter:label1`/`label2`).

Run the complete locale and typography verification from the repository root:

```sh
node --test tests/locale-controller.test.mjs tests/i18n-structure.test.mjs tests/translation-parity.test.mjs tests/home-i18n.test.mjs tests/readable-typography.test.mjs tests/mobile-cube-layout.test.mjs tests/surveillance-hud.test.mjs tests/ideas-collection.test.mjs tests/team-collection.test.mjs
PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH" bundle exec jekyll build
node --test tests/built-site-i18n.test.mjs
git diff --check
```

## Deploy

`git push origin main` → GitHub Pages publishes. `CNAME` pins `crcolab.art`.

After each deploy, `.github/workflows/deploy.yml` submits to IndexNow (Bing and the other
IndexNow engines) every sitemap URL that is new or whose `<lastmod>` differs from the live
sitemap. The key file `848743d002ec4902b69d1638bae65429.txt` at the root must stay there,
named after and containing only the key. An edited post is only resubmitted if its
`last_modified_at` changes.

Agents push PR branches to the fork paulpengtw/crccolab.github.io and open PRs against crcolab/crccolab.github.io main, because the agent account has no push access here. paulpengtw-aiagent/crccolab.github.io is an unrelated copy, not a fork: PRs from it can't target this repo, so don't use it.

## When implementing design hand-offs

Designs may arrive as Claude Design bundles (HTML/CSS/JS prototypes). Treat them as visual reference, not literal source:

1. Read the chat transcript in the bundle — that's where the user's intent lives.
2. Recreate visually pixel-perfect, but drop prototype-only scaffolding (React tweaks panels, Babel, dev-mode CDNs).
3. Fix asset paths to root-absolute for the real deployed location.
4. Keep markup semantic and the page usable without JS where reasonable.

## Don't

- Don't commit secrets, large binaries beyond what's already in `assets/`, or generated files.
- Don't `git push` or open PRs without explicit user request.
- Don't add tracking/analytics without asking.
