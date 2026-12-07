import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { closeMenuOnLeave, playWhenVisible, readHomeConfig, revealHeaderPastHero } from '../script.js';
import { MOTION_EVENT, motionGate, setMotionPaused } from '../animations/motion.js';

const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const [zh, en] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../en/index.html', import.meta.url), 'utf8').catch(() => ''),
]);

test('home config comes from the current page', () => {
  const config = readHomeConfig({ dataset: {
    apiUrl: '/en/api/latest.json',
    sections: '[{"key":"news","label":"Latest News","href":"/en/news/"}]',
  }});
  assert.deepEqual(config, { apiUrl: '/en/api/latest.json', sections: [{ key: 'news', label: 'Latest News', href: '/en/news/' }] });
});

test('team video waits until it nears the viewport, then plays once', () => {
  let plays = 0;
  const video = { play: async () => { plays++; } };
  let observer;
  class FakeObserver {
    constructor(callback, options) { this.callback = callback; this.options = options; observer = this; }
    observe(target) { this.target = target; }
    disconnect() { this.disconnected = true; }
  }

  playWhenVisible(video, FakeObserver);
  assert.equal(observer.target, video);
  assert.equal(plays, 0);
  observer.callback([{ isIntersecting: false }]);
  assert.equal(plays, 0);
  observer.callback([{ isIntersecting: true }]);
  assert.equal(plays, 1);
  assert.equal(observer.disconnected, true);
});

test('team video plays straight away without IntersectionObserver', () => {
  let plays = 0;
  playWhenVisible({ play: async () => { plays++; } }, undefined);
  assert.equal(plays, 1);
});

function fakeClassList() {
  const set = new Set();
  return { set, toggle(name, force) { force ? set.add(name) : set.delete(name); } };
}

test('header stays hidden while the hero title is in view and reveals once it scrolls away', () => {
  const header = { classList: fakeClassList() };
  const title = {};
  let observer;
  class FakeObserver {
    constructor(callback) { this.callback = callback; observer = this; }
    observe(target) { this.target = target; }
  }

  revealHeaderPastHero(header, title, FakeObserver);
  assert.equal(observer.target, title);
  observer.callback([{ isIntersecting: true }]);
  assert.equal(header.classList.set.has('is-revealed'), false);
  observer.callback([{ isIntersecting: false }]);
  assert.equal(header.classList.set.has('is-revealed'), true);
  observer.callback([{ isIntersecting: true }]);
  assert.equal(header.classList.set.has('is-revealed'), false, 'back at the top, the header hides again');
});

test('header shows straight away without IntersectionObserver', () => {
  const header = { classList: fakeClassList() };
  revealHeaderPastHero(header, {}, undefined);
  assert.equal(header.classList.set.has('is-revealed'), true);
});

test('homepages opt into the auto-hiding mobile header before first paint', () => {
  for (const home of [zh, en]) {
    const head = home.slice(0, home.indexOf('</head>'));
    assert.match(head, /classList\.add\('header-autohide'\)/);
  }
});

function fakeDoc({ paused = false } = {}) {
  const classes = new Set(paused ? ['motion-paused'] : []);
  const listeners = {};
  return {
    events: [],
    documentElement: { classList: {
      contains: name => classes.has(name),
      toggle: (name, force) => { force ? classes.add(name) : classes.delete(name); },
    } },
    addEventListener: (type, fn) => { (listeners[type] ||= []).push(fn); },
    dispatchEvent(event) { this.events.push(event.type); (listeners[event.type] || []).forEach(fn => fn(event)); },
  };
}

function fakeQuery(matches = false) {
  const listeners = [];
  return { matches, addEventListener: (type, fn) => listeners.push(fn), flip(value) { this.matches = value; listeners.forEach(fn => fn({ matches: value })); } };
}

test('motion stops for the reduced-motion setting or the visitor pause, and both notify listeners', () => {
  const doc = fakeDoc();
  const query = fakeQuery(false);
  const gate = motionGate(query, doc);
  let changes = 0;
  gate.addEventListener('change', () => { changes++; });
  assert.equal(gate.matches, false);

  const stored = new Map();
  setMotionPaused(true, doc, { setItem: (key, value) => stored.set(key, value) });
  assert.equal(gate.matches, true);
  assert.equal(stored.get('crc-motion'), 'paused');
  assert.deepEqual(doc.events, [MOTION_EVENT]);
  setMotionPaused(false, doc, { setItem: (key, value) => stored.set(key, value) });
  assert.equal(stored.get('crc-motion'), 'on');
  assert.equal(gate.matches, false);

  query.flip(true);
  assert.equal(gate.matches, true);
  assert.equal(changes, 3);
});

test('team video only plays near the viewport while motion is allowed, and pauses with it', () => {
  const doc = fakeDoc({ paused: true });
  const gate = motionGate(fakeQuery(false), doc);
  let plays = 0, pauses = 0;
  const video = { play: async () => { plays++; }, pause: () => { pauses++; } };
  let observer;
  class FakeObserver {
    constructor(callback) { this.callback = callback; observer = this; }
    observe() {}
    disconnect() {}
  }

  playWhenVisible(video, FakeObserver, gate);
  observer.callback([{ isIntersecting: true }]);
  assert.equal(plays, 0, 'paused at load: the poster stays');
  setMotionPaused(false, doc, null);
  assert.equal(plays, 1);
  const pausesBefore = pauses;
  setMotionPaused(true, doc, null);
  assert.equal(pauses, pausesBefore + 1, 'pausing motion pauses the playing reel');
  assert.equal(plays, 1);
});

test('team video waits for the viewport even when motion resumes first', () => {
  const doc = fakeDoc({ paused: true });
  const gate = motionGate(fakeQuery(false), doc);
  let plays = 0;
  class FakeObserver { constructor() {} observe() {} disconnect() {} }
  playWhenVisible({ play: async () => { plays++; }, pause() {} }, FakeObserver, gate);
  setMotionPaused(false, doc, null);
  assert.equal(plays, 0);
});

test('homepages offer a remembered pause-motion toggle and a stateful theme toggle', () => {
  for (const home of [zh, en]) {
    const head = home.slice(0, home.indexOf('</head>'));
    assert.match(head, /localStorage\.getItem\('crc-motion'\) === 'paused'\) document\.documentElement\.classList\.add\('motion-paused'\)/);
    const marquee = home.slice(home.indexOf('<div class="hero__marquee">'), home.indexOf('</section>', home.indexOf('<div class="hero__marquee">')));
    assert.match(marquee, /<button class="motion-toggle" id="motion-toggle" type="button" aria-pressed="false" aria-label="\{\{ ui\.motion\.pause \}\}"/);
    assert.match(home, /<button class="theme-toggle" id="theme-toggle" type="button" aria-pressed="false" aria-label="\{\{ ui\.theme\.purple \}\}"/);
    assert.doesNotMatch(home, /◐|☀/, 'theme toggle draws its icon instead of using glyphs');
  }
  assert.match(css, /\.motion-paused \.crc-marquee__track,\.motion-paused \.cube-float\{animation-play-state:paused\}/);
  assert.match(css, /\.motion-paused \.crc-hud__dot\{animation:none\}/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{[^}]*\.motion-toggle\{display:none\}/);
  assert.match(css, /\.motion-toggle\{[^}]*min-width:var\(--control-min\)[^}]*min-height:var\(--control-min\)/);
});

test('latest-updates section leads with the news lists, then partners, under one distinct heading', () => {
  for (const home of [zh, en]) {
    const section = home.slice(home.indexOf('<section class="section" id="news">'), home.indexOf('</section>', home.indexOf('id="news-list"')));
    assert.match(section, /<h2 class="crc-heading">\s*<span class="crc-heading__[a-z]+">\{\{ ui\.navigation\.latest \}\}<\/span>/);
    assert.ok(section.indexOf('id="news-list"') < section.indexOf('class="news__aside"'), 'news lists come before the partner aside');
    assert.doesNotMatch(home, /crc-card__bar/, 'no bar down the side of the partner cards');
    assert.match(home, /href="#news">\{\{ ui\.navigation\.latest \}\}<span class="crc-btn__arrow"/, 'about CTA names the section it jumps to');
  }
});

test('homepage spacing groups headings with their content and separates groups', () => {
  assert.match(css, /\.section__head\{[^}]*margin-bottom:clamp\(24px,4vw,44px\)/);
  assert.match(css, /\.news__section\{margin-bottom:clamp\(48px,7vw,64px\)\}/);
  assert.match(css, /\.news__section-head\+\.crc-news\{border-top:0;padding-top:6px\}/);
  assert.match(css, /\.team-card\{[^}]*display:flex;flex-direction:column/);
  assert.match(css, /\.team-card__profile\{[^}]*margin-top:auto/);
  assert.match(css, /text-wrap:pretty/);
  assert.match(css, /\.about__body\{max-width:65ch;margin:0\}/);
});

test('focus indicators are solid brand rings that read on both themes', () => {
  assert.match(css, /--focus:var\(--crc-purple\);\s*--ring:0 0 0 2px var\(--surface-page\),0 0 0 4px var\(--focus\)/);
  assert.match(css, /\.theme-purple\{\s*--focus:var\(--crc-lime\);\s*--ring:0 0 0 2px var\(--surface-page\),0 0 0 4px var\(--focus\)/);
  assert.match(css, /:where\(a,button,summary,\[tabindex\]\):focus-visible\{outline:2px solid var\(--focus\)/);
  assert.match(css, /\.team-card__profile:focus-visible\{outline:none;box-shadow:var\(--ring\)\}/);
  assert.doesNotMatch(css, /team-card__profile:focus-visible\{color:var\(--crc-lime\)/, 'lime-on-lavender focus is gone');
  assert.match(css, /\.theme-purple \.crc-btn--primary\{--_bg:var\(--crc-lime\)/);
  assert.match(css, /button\.team-card__names:focus-visible\{outline:2px solid var\(--focus\)/);
  assert.match(css, /\.news__section-more\{[^}]*color:var\(--text-brand\)/, 'View all follows the theme instead of fixed purple');
});

test('English pages take curly quotes from a Latin face, not the full-width CJK glyph', () => {
  assert.match(css, /@font-face\{font-family:"CRC Latin Quotes";[^}]*unicode-range:U\+2018-201F/);
  assert.match(css, /:root:lang\(en\)\{--font-body:"CRC Latin Quotes",/);
});

test('homepages lazy-start a small team video and skip the poster-duplicate image', () => {
  for (const home of [zh, en]) {
    assert.match(home, /<video class="crc-hud__media team__video" muted loop playsinline preload="none"/);
    assert.doesNotMatch(home, /team__video[^>]*autoplay/);
    assert.ok(home.indexOf('team-video.webm') < home.indexOf('team-video.mp4'), 'WebM is listed before MP4');
    assert.doesNotMatch(home, /\/assets\/team\.jpg/);
    assert.match(home, /<script data-cfasync="false">\s*try \{\s*if \(localStorage\.getItem\('crc-theme'\)/);
  }
});

test('homepages are reciprocal, single-language static pages', () => {
  assert.match(zh, /^---[\s\S]*locale: zh-Hant[\s\S]*---/);
  assert.match(en, /^---[\s\S]*locale: en-US[\s\S]*permalink: \/en\/[\s\S]*---/);
  assert.match(zh, /hreflang="en-US" href="https:\/\/crcolab\.art\/en\/"/);
  assert.match(en, /hreflang="zh-Hant" href="https:\/\/crcolab\.art\/"/);
  assert.match(zh, /data-api-url="\/api\/latest\.json"/);
  assert.match(en, /data-api-url="\/en\/api\/latest\.json"/);
  assert.doesNotMatch(zh, /class="(?:about__en|team-card__role-en|crc-heading__en)"/);
  assert.doesNotMatch(en, /class="(?:about__zh|team-card__role-zh|crc-heading__zh)"/);
  for (const home of [zh, en]) {
    assert.match(home, /class="crc-btn crc-btn--primary crc-btn--sm site-header__latest"/);
  }
});

test('Chinese homepage localizes generic interface copy', () => {
  assert.match(zh, /id="theme-toggle" type="button" aria-pressed="false" aria-label="\{\{ ui\.theme\.purple \}\}" title="\{\{ ui\.theme\.purple \}\}"/);
  assert.match(zh, /<source src="\/assets\/team-video\.mp4" type="video\/mp4">\s*團隊合照\s*<\/video>/);
  assert.match(zh, /<a href="mailto:mclee@gate\.sinica\.edu\.tw">電子郵件<\/a>/);
  assert.match(zh, />在台灣用心製作<\/span>/);
  assert.doesNotMatch(zh, /Switch light \/ purple theme|Switch theme|Team photo|>Email<|Made with ❤️ in Taiwan/);
});

test('Chinese homepage localizes its brand and feed labels', () => {
  assert.match(zh, /class="site-header__brand" aria-label="CRC 首頁"/);
  for (const [title, href] of [
    ['CRC — 所有更新', '/feed.xml'],
    ['CRC — 最新訊息', '/news/feed.xml'],
    ['CRC — 活動', '/events/feed.xml'],
    ['CRC — 媒體報導', '/records/feed.xml'],
  ]) {
    assert.match(zh, new RegExp(`title="${title}" href="${href.replaceAll('.', '\\.')}"`));
  }
  assert.doesNotMatch(zh, /aria-label="CRC home"|title="CRC — (?:All updates|News|Events|Media)"/);
  assert.match(en, /aria-label="CRC home"/);
  assert.match(en, /title="CRC — All updates"/);
});

test('HUD target accessible names reference only the current locale', () => {
  for (const id of ['lulu', 'meichun', 'cheng', 'tzu-tung', 'sean']) {
    const zhTarget = zh.match(new RegExp(`<button[^>]*class="team-member-target"[^>]*data-member-id="${id}"[^>]*>`))?.[0];
    const enTarget = en.match(new RegExp(`<button[^>]*class="team-member-target"[^>]*data-member-id="${id}"[^>]*>`))?.[0];
    assert.ok(zhTarget, `missing Chinese target for ${id}`);
    assert.ok(enTarget, `missing English target for ${id}`);
    assert.match(zhTarget, new RegExp(`aria-labelledby="team-member-${id}-name-zh team-member-${id}-role-zh"`));
    assert.doesNotMatch(zhTarget, new RegExp(`team-member-${id}-(?:name|role)-en`));
    assert.match(enTarget, new RegExp(`aria-labelledby="team-member-${id}-name-en team-member-${id}-role-en"`));
    assert.doesNotMatch(enTarget, new RegExp(`team-member-${id}-(?:name|role)-zh`));
  }
});

test('homepage H1 names the organization once, as sr-only text', () => {
  const textOf = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  for (const [home, name] of [
    [zh, '賽伯格韌性實驗室 Cyborg Resilience Co-lab'],
    [en, 'Cyborg Resilience Co-lab'],
  ]) {
    const h1 = home.match(/<h1 class="hero__title">([\s\S]*?)<\/h1>/)?.[1] ?? '';
    const srOnly = h1.match(/<span class="sr-only">((?:[^<]|<span[^>]*>[^<]*<\/span>)*)<\/span>/)?.[1];
    assert.ok(srOnly !== undefined, 'H1 has an .sr-only name span');
    assert.equal(textOf(srOnly), name);
    assert.doesNotMatch(h1, /role="img"|aria-label=/, 'H1 must not announce the name a second time');
    const logotypes = h1.match(/<span class="logotype[^"]*"[^>]*>/g) ?? [];
    assert.ok(logotypes.length > 0, 'H1 logotype spans found');
    for (const tag of logotypes) assert.match(tag, /aria-hidden="true"/);
    const srOnlyElements = home.match(/<(\w+)[^>]*class="sr-only"[^>]*>(?:[^<]|<(\w+)[^>]*>[^<]*<\/\2>)*<\/\1>/g) ?? [];
    const repeats = srOnlyElements.filter(el => el.includes('Cyborg Resilience Co-lab'));
    assert.equal(repeats.length, 1, 'only the H1 .sr-only span may repeat the name on the page');
    assert.ok(h1.includes(repeats[0]), 'the .sr-only name repeat must be the H1 span');
  }
});

test('home pages advertise a 4th latest block for ideas', () => {
  assert.match(zh, /"key":"ideas","label":"提點子"/);
  assert.match(en, /"key":"ideas","label":"Ideas"/);
});

test('home pages advertise a 5th latest block for publications, after ideas', () => {
  assert.match(zh, /"key":"ideas"[^}]*\},\{"key":"pub","label":"著作","viewAll":"查看全部","href":"\/pub\/"\}\]/);
  assert.match(en, /"key":"ideas"[^}]*\},\{"key":"pub","label":"Publications","viewAll":"View all","href":"\/en\/pub\/"\}\]/);
});

test('every team card exposes a profile link to /team/<slug>/', () => {
  const slugs = ['lulu', 'meichun', 'cheng', 'tzu-tung', 'sean', 'rosa-kuo'];
  for (const slug of slugs) {
    assert.match(zh, new RegExp(`<a class="team-card__profile" href="/team/${slug}/"`), `zh missing profile link for ${slug}`);
    assert.match(en, new RegExp(`<a class="team-card__profile" href="/en/team/${slug}/"`), `en missing profile link for ${slug}`);
  }
});

test('header site-nav includes an Ideas link in both locales', () => {
  assert.match(zh, /<nav class="site-nav"[^>]*>[\s\S]*?<a href="\/ideas\/" class="site-nav__link">提點子<\/a>[\s\S]*?<\/nav>/);
  assert.match(en, /<nav class="site-nav"[^>]*>[\s\S]*?<a href="\/en\/ideas\/" class="site-nav__link">Ideas<\/a>[\s\S]*?<\/nav>/);
});

test('narrow screens reach every section through a menu button that opens the site-nav popover', () => {
  for (const home of [zh, en]) {
    assert.match(home, /<nav class="site-nav" id="site-nav" popover aria-label="\{\{ ui\.navigation\.label \}\}">/);
    assert.match(home, /<button class="site-menu-toggle" type="button" popovertarget="site-nav" aria-label="\{\{ ui\.navigation\.menu \}\}">/);
    assert.match(home, /popovertarget="site-nav" popovertargetaction="hide" aria-label="\{\{ ui\.navigation\.close_menu \}\}"/);
    const nav = home.slice(home.indexOf('<nav class="site-nav"'), home.indexOf('</nav>', home.indexOf('<nav class="site-nav"')));
    assert.equal((nav.match(/class="site-nav__link"/g) || []).length, 7, 'all seven destinations are in the menu');
  }
});

test('homepage footer navigation lists every section the header does', () => {
  for (const [home, prefix] of [[zh, ''], [en, '/en']]) {
    const footer = home.slice(home.indexOf('<footer'));
    for (const section of ['news', 'events', 'records', 'ideas', 'pub']) {
      assert.ok(footer.includes(`href="${prefix}/${section}/"`), `footer links ${prefix}/${section}/`);
    }
  }
});

function fakeMenu({ open = true } = {}) {
  const listeners = {};
  return {
    hidden: 0,
    matches: selector => selector === ':popover-open' && open,
    contains: node => node?.inside === true,
    addEventListener: (type, fn) => { listeners[type] = fn; },
    hidePopover() { this.hidden++; open = false; },
    fire: (type, event) => listeners[type](event),
  };
}

test('menu closes after a link is chosen, when focus leaves it, and when the screen widens', async () => {
  let widen;
  const mq = { addEventListener: (type, fn) => { widen = fn; } };

  const picked = fakeMenu();
  closeMenuOnLeave(picked, mq);
  picked.fire('click', { target: { closest: selector => selector === 'a' ? {} : null } });
  assert.equal(picked.hidden, 0, 'the in-page jump runs before the menu closes');
  await new Promise(resolve => setTimeout(resolve));
  assert.equal(picked.hidden, 1);

  const tabbedOut = fakeMenu();
  closeMenuOnLeave(tabbedOut, mq);
  tabbedOut.fire('focusout', { relatedTarget: { inside: true } });
  assert.equal(tabbedOut.hidden, 0, 'moving focus within the menu keeps it open');
  tabbedOut.fire('focusout', { relatedTarget: { inside: false } });
  assert.equal(tabbedOut.hidden, 1);

  const widened = fakeMenu();
  closeMenuOnLeave(widened, mq);
  widen({ matches: true });
  assert.equal(widened.hidden, 0, 'still narrow: stays open');
  widen({ matches: false });
  assert.equal(widened.hidden, 1);

  const closed = fakeMenu({ open: false });
  closeMenuOnLeave(closed, mq);
  closed.fire('click', { target: { closest: () => ({}) } });
  await new Promise(resolve => setTimeout(resolve));
  assert.equal(closed.hidden, 0, 'never hides a menu that is not open');
});

test('homepage Organization JSON-LD names a 112px+ square PNG logo and the footer Facebook page', async () => {
  const organizationOf = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json))
    .find(data => data['@type'] === 'Organization');
  const blocks = [];
  for (const [locale, html] of [['zh-Hant', zh], ['en-US', en]]) {
    const org = organizationOf(html);
    assert.ok(org, `${locale} homepage has an Organization block`);
    assert.ok(org.logo.startsWith('https://crcolab.art/'), `${locale} logo is on crcolab.art`);
    const png = await readFile(new URL(`../${org.logo.slice('https://crcolab.art/'.length)}`, import.meta.url));
    assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], `${locale} logo is a PNG`);
    assert.equal(png.toString('ascii', 12, 16), 'IHDR');
    assert.equal(png.readUInt32BE(16), png.readUInt32BE(20), `${locale} logo is square`);
    assert.ok(png.readUInt32BE(16) >= 112, `${locale} logo is at least 112px`);
    const footerFacebook = html.match(/<footer[\s\S]*?<\/footer>/)[0].match(/<a href="(https:\/\/www\.facebook\.com\/[^"]+)"/)[1];
    assert.ok(Array.isArray(org.sameAs), `${locale} sameAs is a list`);
    assert.ok(org.sameAs.includes('https://github.com/crcolab/'), `${locale} sameAs keeps GitHub`);
    assert.ok(org.sameAs.includes(footerFacebook), `${locale} sameAs includes the footer Facebook page`);
    blocks.push(org);
  }
  // url, description and knowsAbout (glossary terms named and linked per locale) are localized;
  // everything else must match across locales.
  const localized = new Set(['url', 'description', 'knowsAbout']);
  const [zhShared, enShared] = blocks.map(org => Object.fromEntries(Object.entries(org).filter(([key]) => !localized.has(key))));
  assert.deepEqual(enShared, zhShared);
});
