import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { assertApprovedHeadingScale } from './helpers/heading-scale-css.mjs';

const [css, sections, consent, hackathonCss, hackathonPage] = await Promise.all([
  readFile(new URL('../styles.css', import.meta.url), 'utf8'),
  readFile(new URL('../sections.css', import.meta.url), 'utf8'),
  readFile(new URL('../assets/consent.js', import.meta.url), 'utf8'),
  readFile(new URL('../events/hackathon-2026/styles.css', import.meta.url), 'utf8'),
  readFile(new URL('../events/hackathon-2026/index.html', import.meta.url), 'utf8'),
]);

function runConsent(dataset = {}, { dock = null } = {}) {
  const makeElement = tagName => ({
    tagName,
    children: [],
    attributes: {},
    listeners: {},
    style: {},
    appendChild(child) { this.children.push(child); },
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(type, listener) { this.listeners[type] = listener; },
    remove() { this.removed = true; },
  });
  const document = {
    currentScript: { dataset },
    head: makeElement('head'),
    body: makeElement('body'),
    createElement: makeElement,
    getElementById: id => (id === 'crc-dock' ? dock : null),
  };
  const writes = [];
  const updates = [];
  const localStorage = {
    getItem: () => null,
    setItem: (key, value) => writes.push([key, value]),
  };
  const gtag = (...args) => updates.push(args);

  runInNewContext(consent, { document, localStorage, gtag });
  const banner = (dock || document.body).children[0];
  const message = banner.children[0];
  const [accept, reject] = banner.children[1].children;
  return { accept, banner, message, reject, updates, writes };
}

function canonicalHeadingFixture(extraCss = '') {
  return `
    :root{
      --fs-section-heading:clamp(2.5rem,5vw,4rem);
      --fs-subsection-heading:clamp(1.5rem,2vw,1.75rem)
    }
    .crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font-size:var(--fs-section-heading);font-weight:700
    }
    .news__section-title{font-size:var(--fs-subsection-heading)}
    ${extraCss}
  `;
}

test('shared CSS defines the approved readable hierarchy', () => {
  assert.match(css, /--fs-body:1\.125rem/);
  assert.match(css, /--fs-supporting:1rem/);
  assert.match(css, /--fs-label:\.875rem/);
  assert.match(css, /--control-min:44px/);
  assert.match(css, /body\{[\s\S]*font-size:var\(--fs-body\)/);
});

test('shared headings use the approved elderly-friendly responsive scale', () => {
  assertApprovedHeadingScale(css, 'source styles.css');
});

test('heading scale guard catches max-width overrides outside the comment-delimited slice', () => {
  const fixture = `
    :root{
      --fs-section-heading:clamp(2.5rem,5vw,4rem);
      --fs-subsection-heading:clamp(1.5rem,2vw,1.75rem)
    }
    .crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font-size:var(--fs-section-heading);font-weight:700
    }
    .news__section-title{font-size:var(--fs-subsection-heading)}
    /* ---------- Responsive ---------- */
    @media (max-width:900px){.unrelated{margin:0}}
    /* ---------- homepage latest-3 section blocks ---------- */
    @media (max-width:480px){
      .unrelated{display:grid}
      .crc-heading__en,.crc-heading__zh,.crc-heading__title{font-size:1rem}
    }
  `;

  assert.throws(
    () => assertApprovedHeadingScale(fixture, 'late media fixture'),
    /max-width media: \.crc-heading__en font-size 1rem falls below 2\.5rem/,
  );
});

test('heading scale guard allows harmless responsive changes and safe font-size minima', () => {
  const fixture = `
    :root{
      --fs-section-heading:clamp(2.5rem,5vw,4rem);
      --fs-subsection-heading:clamp(1.5rem,2vw,1.75rem)
    }
    .crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font-size:var(--fs-section-heading);font-weight:700
    }
    .news__section-title{font-size:var(--fs-subsection-heading)}
    @media (max-width:600px){
      .crc-heading__en{margin-block:1rem;line-height:1.1}
      .news__section-title{margin:0;line-height:1.2}
    }
    @media (max-width:480px){
      .crc-heading__en,.crc-heading__zh,.crc-heading__title{font-size:2.75rem}
      .news__section-title{font-size:clamp(1.5rem,4vw,2rem)}
    }
  `;

  assert.doesNotThrow(() => assertApprovedHeadingScale(fixture, 'safe media fixture'));
});

test('heading scale guard rejects later locale-specific size or weight declarations', () => {
  for (const override of [
    '.crc-heading__en{font-size:3rem}',
    '.crc-heading__title{font-weight:600}',
  ]) {
    assert.throws(
      () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'divergent cascade fixture'),
      /later font-size\/font-weight rule must treat locale\/title headings equally/,
    );
  }
});

test('heading scale guard rejects higher-specificity typography before the canonical rule', () => {
  const fixture = `
    .theme .crc-heading__en{font-size:1rem}
    ${canonicalHeadingFixture()}
  `;

  assert.throws(
    () => assertApprovedHeadingScale(fixture, 'pre-canonical fixture'),
    /later font-size\/font-weight rule must treat locale\/title headings equally|section heading font-size/,
  );
});

test('heading scale guard rejects font shorthand on target heading rules', () => {
  const override = `
    .crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font:400 1rem sans-serif
    }
  `;

  assert.throws(
    () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'font shorthand fixture'),
    /font shorthand/,
  );
});

test('heading scale guard rejects non-canonical heading token shadow declarations', () => {
  assert.throws(
    () => assertApprovedHeadingScale(
      canonicalHeadingFixture('body{--fs-section-heading:1rem}'),
      'token shadow fixture',
    ),
    /--fs-section-heading must be declared only in the canonical :root contract/,
  );
});

test('heading scale guard preserves and rejects important target typography', () => {
  for (const override of [
    `.crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font-size:var(--fs-section-heading)!important;font-weight:700
    }`,
    `.crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font-size:1rem!important;font-size:var(--fs-section-heading);font-weight:700
    }`,
  ]) {
    assert.throws(
      () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'important fixture'),
      /target typography declarations must not use !important/,
    );
  }
});

test('heading scale guard rejects a bad later grouped section-heading override', () => {
  const override = `
    .crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font-size:1rem;font-weight:400
    }
  `;

  assert.throws(
    () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'grouped cascade fixture'),
    /later section heading font-size must consume var\(--fs-section-heading\)/,
  );
});

test('heading scale guard rejects a bad later non-media news-title override', () => {
  assert.throws(
    () => assertApprovedHeadingScale(
      canonicalHeadingFixture('.news__section-title{font-size:1rem}'),
      'news cascade fixture',
    ),
    /later news title font-size must consume var\(--fs-subsection-heading\)/,
  );
});

test('heading scale guard requires the exact canonical token and selector contracts', () => {
  const fixedMinimumFixture = `
    :root{
      --fs-section-heading:2.5rem;
      --fs-subsection-heading:1.5rem
    }
    .crc-heading__en,.crc-heading__zh,.crc-heading__title{
      font-size:2.5rem;font-weight:400
    }
    .news__section-title{font-size:1.5rem}
  `;

  assert.throws(
    () => assertApprovedHeadingScale(fixedMinimumFixture, 'fixed minimum fixture'),
    /canonical/,
  );

  for (const [label, fixture, expected] of [
    [
      'subsection token',
      canonicalHeadingFixture().replace('clamp(1.5rem,2vw,1.75rem)', '1.5rem'),
      /canonical --fs-subsection-heading/,
    ],
    [
      'grouped heading size',
      canonicalHeadingFixture().replace('font-size:var(--fs-section-heading)', 'font-size:2.5rem'),
      /canonical grouped heading font-size/,
    ],
    [
      'grouped heading weight',
      canonicalHeadingFixture().replace('font-weight:700', 'font-weight:400'),
      /canonical grouped heading font-weight/,
    ],
    [
      'news title size',
      canonicalHeadingFixture().replace('font-size:var(--fs-subsection-heading)', 'font-size:1.5rem'),
      /canonical \.news__section-title font-size/,
    ],
  ]) {
    assert.throws(
      () => assertApprovedHeadingScale(fixture, `${label} fixture`),
      expected,
    );
  }
});

test('heading scale guard catches contextual and compound heading overrides', () => {
  for (const override of [
    '.theme .crc-heading__en{font-size:1rem}',
    '.crc-heading__title.featured{font-weight:400}',
  ]) {
    assert.throws(
      () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'compound selector fixture'),
      /later font-size\/font-weight rule must treat locale\/title headings equally/,
    );
  }
});

test('heading scale guard catches responsive token overrides in inherited and target scopes', () => {
  for (const override of [
    '@media (max-width:480px){:root{--fs-section-heading:1rem}}',
    '@media (max-width:480px){html.theme{--fs-subsection-heading:1rem}}',
    '@media (max-width:480px){body{--fs-section-heading:1rem}}',
    '@media (max-width:480px){.theme .crc-heading__en{--fs-section-heading:1rem}}',
    '@media (max-width:480px){.theme .news__section-title{--fs-subsection-heading:1rem}}',
  ]) {
    assert.throws(
      () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'responsive token fixture'),
      /max-width media.*falls below/,
    );
  }
});

for (const [label, override] of [
  ['40px section size', '@media (max-width:480px){.crc-heading__en,.crc-heading__zh,.crc-heading__title{font-size:40px}}'],
  ['24px subsection size', '@media (max-width:480px){.news__section-title{font-size:24px}}'],
  ['max() floor', '@media (max-width:480px){.crc-heading__en,.crc-heading__zh,.crc-heading__title{font-size:max(2.5rem,5vw)}}'],
  ['positive calc() floor', '@media (max-width:480px){.crc-heading__en,.crc-heading__zh,.crc-heading__title{font-size:calc(2.5rem + 1vw)}}'],
]) {
  test(`heading scale guard accepts a demonstrably safe ${label}`, () => {
    assert.doesNotThrow(
      () => assertApprovedHeadingScale(canonicalHeadingFixture(override), `${label} fixture`),
    );
  });
}

test('heading scale guard still rejects undersized or non-demonstrable responsive values', () => {
  for (const override of [
    '@media (max-width:480px){.news__section-title{font-size:23px}}',
    '@media (max-width:480px){.news__section-title{font-size:min(1.5rem,5vw)}}',
    '@media (max-width:480px){.crc-heading__en,.crc-heading__zh,.crc-heading__title{font-size:calc(2rem + 1rem)}}',
    '@media (max-width:480px){.crc-heading__en,.crc-heading__zh,.crc-heading__title{font-size:calc(2.5rem - 1vw)}}',
  ]) {
    assert.throws(
      () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'unsafe value fixture'),
      /falls below|no demonstrable/,
    );
  }
});

test('heading scale guard keeps responsive section-heading weight at 700', () => {
  const override = `
    @media (max-width:480px){
      .crc-heading__en,.crc-heading__zh,.crc-heading__title{
        font-size:40px;font-weight:400
      }
    }
  `;

  assert.throws(
    () => assertApprovedHeadingScale(canonicalHeadingFixture(override), 'responsive weight fixture'),
    /later section heading font-weight must remain 700/,
  );
});

test('meaningful shared components consume readable tokens', () => {
  for (const selector of ['crc-btn', 'site-nav__link', 'crc-news__excerpt', 'footer__col a', 'team-member-panel__role']) {
    assert.match(css, new RegExp(`\\.${selector.replace(' ', '\\s+')}[^}]*font-size:var\\(--fs-(?:body|supporting|label)\\)`));
  }
  assert.match(sections, /\.item__body[^}]*font-size:var\(--fs-body\)/);
  assert.match(sections, /\.item__body[^}]*max-width:65ch/);
  assert.match(css, /button\.team-card__names\{[^}]*min-height:var\(--control-min\)[^}]*min-width:var\(--control-min\)/);
});

test('shared headers reflow at narrow effective viewports without shrinking controls', () => {
  assert.match(css, /@media \(max-width:520px\)\{[\s\S]*?\.site-header\{[^}]*flex-wrap:wrap[^}]*\}[\s\S]*?\.site-header__latest\{display:none\}/);
  assert.match(css, /@media \(max-width:360px\)\{[\s\S]*?\.site-header\{gap:8px\}/);
  assert.match(css, /\.site-header__actions\{[^}]*flex:none/, 'header controls wrap to a new row instead of shrinking');
  assert.match(css, /\.site-menu-toggle\{[^}]*min-width:var\(--control-min\)[^}]*min-height:var\(--control-min\)/);
  assert.match(sections, /@media \(max-width:360px\)\{[\s\S]*?\.topbar__inner\{[^}]*padding-inline:8px[^}]*\}[\s\S]*?\.topbar__home\{[^}]*min-width:var\(--control-min\)[^}]*\}/);
  assert.match(sections, /\.topbar__home,\.locale-switcher a[^}]*min-height:var\(--control-min\)/);
  assert.doesNotMatch(sections, /\.topbar__home span:last-child[^{]*\{[^}]*display:none/,
    'the narrow back link keeps its label as an accessible name');
  assert.match(sections, /\.topbar__home span:last-child\{[^}]*clip-path:inset\(50%\)/);
});

test('a long unbroken team member name wraps inside its card instead of widening the page', () => {
  assert.match(css, /\.team-card__names\{[^}]*max-width:100%/);
  assert.match(css, /\.team-card__name\{[^}]*overflow-wrap:anywhere/);
});

test('homepage header brand retains a 44px minimum target height', () => {
  assert.match(css, /\.site-header__brand\{[^}]*min-height:var\(--control-min\)/);
});

test('section footer links retain 44px minimum target dimensions', () => {
  assert.match(sections, /\.sections-footer__inner a\{[^}]*min-width:var\(--control-min\)[^}]*justify-content:flex-start/);
  assert.match(sections, /\.topbar__home,\.locale-switcher a,\.sections-footer a\{min-height:var\(--control-min\)\}/);
});

test('section navigation uses supporting text and standalone 44px link targets', () => {
  assert.match(
    sections,
    /\.topbar__home,\.topbar__crumb a,\.index-page__feed,\.index-page__feed a,\.sections-footer__inner a,\.item__backlink\{font-size:var\(--fs-supporting\)\}/,
  );
  assert.match(
    sections,
    /\.topbar__crumb a,\.index-page__feed a,\.item__backlink a\{display:inline-flex;align-items:center;min-height:var\(--control-min\)\}/,
  );
  assert.doesNotMatch(sections, /\.item__body a\{[^}]*min-height:var\(--control-min\)/);
});

test('consent receives one locale and uses readable control sizes', () => {
  assert.match(consent, /currentScript\.dataset/);
  assert.match(consent, /font-size:16px/);
  assert.match(consent, /min-height:44px/);
  assert.doesNotMatch(consent, /class="en"|font-size:12px|font-size:13px/);
});

test('dataset-provided consent renders exactly the supplied locale', () => {
  const rendered = runConsent({ message: 'English message', accept: 'Accept', reject: 'Decline' });
  assert.equal(rendered.message.textContent, 'English message');
  assert.equal(rendered.accept.textContent, 'Accept');
  assert.equal(rendered.reject.textContent, 'Decline');
});

test('consent joins the shared bottom dock when the page provides one', () => {
  const dock = { children: [], appendChild(child) { this.children.push(child); } };
  const { banner } = runConsent({}, { dock });
  assert.equal(dock.children[0], banner);
});

test('dataset-free consent renders meaningful legacy copy', () => {
  const rendered = runConsent();
  assert.equal(rendered.message.textContent, '本站使用 Cookie 進行匿名流量分析（Google Analytics）。 This site uses cookies for anonymous traffic analytics (Google Analytics).');
  assert.equal(rendered.accept.textContent, '接受 Accept');
  assert.equal(rendered.reject.textContent, '拒絕 Decline');
});

test('dataset-free consent actions preserve storage and Consent Mode behavior', () => {
  const accepted = runConsent();
  accepted.accept.listeners.click();
  assert.deepEqual(accepted.writes, [['crc-consent', 'granted']]);
  assert.deepEqual(JSON.parse(JSON.stringify(accepted.updates)), [[
    'consent', 'update', {
      analytics_storage: 'granted', ad_storage: 'granted',
      ad_user_data: 'granted', ad_personalization: 'granted',
    },
  ]]);
  assert.equal(accepted.banner.removed, true);

  const rejected = runConsent();
  rejected.reject.listeners.click();
  assert.deepEqual(rejected.writes, [['crc-consent', 'denied']]);
  assert.deepEqual(JSON.parse(JSON.stringify(rejected.updates)), [[
    'consent', 'update', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied',
    },
  ]]);
  assert.equal(rejected.banner.removed, true);
});

test('Hackathon 2026 stays outside the token rollout and uses legacy consent invocation', () => {
  assert.doesNotMatch(hackathonCss, /--fs-body|--control-min/);
  assert.match(hackathonPage, /<script src="\/assets\/consent\.js" defer><\/script>/);
});

test('no page loads Noto Sans TC as a web font; Chinese text uses system CJK fonts', async () => {
  const pages = [
    'index.html', 'en/index.html', '404.html', '_includes/head-seo.html',
    'events/hackathon-2026/index.html', '_layouts/household-digital-go-bag.html',
    'ideas/household-digital-go-bag/why/index.html',
    'ideas/household-digital-go-bag/about/index.html',
    'ideas/household-digital-go-bag/family/index.html',
  ];
  for (const page of pages) {
    const html = await readFile(new URL('../' + page, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /fonts\.googleapis\.com\/css2\?[^"']*Noto\+Sans\+TC/, page);
  }
  assert.match(css, /--font-body:[^;]*"PingFang TC"[^;]*"Microsoft JhengHei"/);
});

test('narrow homepage header keeps its controls on the first screen and holds back only the brand', () => {
  assert.doesNotMatch(css, /\.header-autohide \.site-header:not\(\.is-revealed\)[^{]*\{[^}]*transform/,
    'the header no longer slides off-screen over the hero');
  assert.match(css, /\.header-autohide \.site-header:not\(\.is-revealed\) \.site-header__brand\{[^}]*visibility:hidden/);
  assert.match(css, /\.header-autohide \.hero\{padding-top:84px\}/, 'the hero lockup starts below the controls');
});

test('hackathon page readable text meets the 14px label floor and its links are 44px targets', () => {
  assert.doesNotMatch(hackathonCss, /font-size:\d+[a-z]+px/, 'no corrupted font-size values');
  const decorative = /^\.(hud-card|sponsor-card \.placeholder|speakers \.chip\.host::before)/;
  for (const [, selector, size] of hackathonCss.matchAll(/([^{}]+)\{[^}]*?font-size:(\d+)px/g)) {
    const name = selector.trim().split('\n').pop().trim();
    if (decorative.test(name)) continue;
    assert.ok(Number(size) >= 14, name + ' is ' + size + 'px');
  }
  assert.match(hackathonCss, /\.offgrid-hosts__names\{[^}]*font-size:clamp\(14px/);
  assert.match(hackathonCss, /\.venue__map \.map-link\{[^}]*min-height:44px/);
  assert.match(hackathonCss, /\.footer a\{[^}]*min-height:44px/);
  assert.match(hackathonCss, /\.topbar__home\{[^}]*min-height:44px/);
});

test('post heading roles step down from the title: h1 > h2 > h3 > body at every width', () => {
  const clampPx = (expr, width) => {
    const [min, fluid, max] = expr.split(',').map(part => part.trim());
    const px = value => value.endsWith('rem') ? parseFloat(value) * 16 : value.endsWith('vw') ? parseFloat(value) * width / 100 : parseFloat(value);
    return Math.min(px(max), Math.max(px(min), px(fluid)));
  };
  const size = selector => {
    const match = sections.match(new RegExp(selector.replace(/[.]/g, '\\.') + '\\{[^}]*font-size:clamp\\(([^)]*)\\)'));
    assert.ok(match, selector + ' sets a clamp() size');
    return match[1];
  };
  const h1 = size('.item__title'), h2 = size('.item__body h2'), h3 = size('.item__body h3');
  for (const width of [320, 390, 768, 1024, 1280, 1600]) {
    const [a, b, c] = [clampPx(h1, width), clampPx(h2, width), clampPx(h3, width)];
    assert.ok(a / b >= 1.2 && b / c >= 1.2 && c > 18, `at ${width}px: ${a} / ${b} / ${c}`);
  }
  assert.match(sections, /\.item__body h4\{font-size:var\(--fs-body\)/);
  assert.match(sections, /\.item__body h2\{[^}]*margin:2em 0 \.6em/, 'more space above a heading than below');
  assert.doesNotMatch(sections, /\.item__fulltext h[234]\{/, 'the full text uses the same heading scale');
});
