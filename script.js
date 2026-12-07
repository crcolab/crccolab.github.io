import { initSurveillanceHUD } from './animations/surveillance-hud.js';
import { PAUSED_CLASS, motionGate, setMotionPaused } from './animations/motion.js';

export function readHomeConfig(container) {
  const apiUrl = container?.dataset.apiUrl || '/api/latest.json';
  let sections = [];
  try { sections = JSON.parse(container?.dataset.sections || '[]'); } catch { sections = []; }
  return { apiUrl, sections };
}

export async function loadNews(){
  const container = document.getElementById('news-list');
  if(!container) return;
  const { apiUrl, sections } = readHomeConfig(container);

  let data;
  try {
    const response = await fetch(apiUrl);
    if(!response.ok) throw new Error(String(response.status));
    data = await response.json();
  } catch {
    // Keep the build-time blocks (_includes/home-latest.html) when the JSON is unreachable.
    if(container.querySelector('.news__section')) return;
    container.innerHTML = sections.map(section =>
      `<p class="news__fallback"><a href="${section.href}">${escapeHtml(section.label)} →</a></p>`
    ).join('');
    return;
  }

  container.innerHTML = sections.map(section => {
    const items = (data[section.key] || []).map(item => `<a class="crc-news crc-news--link" href="${escapeHtml(item.url)}"><div class="crc-news__meta"><span class="crc-news__date">${escapeHtml(item.date)}</span><span class="crc-news__cat">${escapeHtml(item.category)}</span>${item.event_date ? `<span class="crc-news__cat">${escapeHtml(container.dataset.eventLabel || '')} ${escapeHtml(item.event_date)}</span>` : ''}</div><div class="crc-news__row"><div><h4 class="crc-news__title">${escapeHtml(item.title)}</h4><p class="crc-news__excerpt">${escapeHtml(item.summary)}</p></div><span class="crc-news__arrow" aria-hidden="true">↗</span></div></a>`).join('');
    return `<section class="news__section"><div class="news__section-head"><h3 class="news__section-title">${escapeHtml(section.label)}</h3><a class="news__section-more" href="${section.href}">${escapeHtml(section.viewAll)} →</a></div>${items}</section>`;
  }).join('');
}

export function escapeHtml(str){
  return String(str)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#039;');
}

// The team reel sits below the fold; with preload="none" nothing downloads until it nears the viewport.
// With a motion gate it also stays on its poster while motion is paused or reduced, and follows the toggle.
export function playWhenVisible(video, Observer = globalThis.IntersectionObserver, gate = null){
  if(!video) return;
  let near = false;
  const sync = () => {
    if(gate?.matches){ video.pause?.(); return; }
    if(near) video.play().catch(() => {});
  };
  gate?.addEventListener('change', sync);
  if(typeof Observer !== 'function'){ near = true; sync(); return; }
  const observer = new Observer(entries => {
    if(!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    near = true;
    sync();
  }, { rootMargin: '400px 0px' });
  observer.observe(video);
}

function initMotionToggle(){
  const btn = document.getElementById('motion-toggle');
  if(!btn) return;
  const root = document.documentElement;
  const paint = () => { btn.setAttribute('aria-pressed', String(root.classList.contains(PAUSED_CLASS))); };
  paint();
  btn.addEventListener('click', () => {
    setMotionPaused(!root.classList.contains(PAUSED_CLASS));
    paint();
  });
}

// On narrow screens the header duplicates the hero lockup, so it waits off-screen (CSS, .header-autohide)
// until the hero title has scrolled away, and hides again back at the top.
export function revealHeaderPastHero(header, heroTitle, Observer = globalThis.IntersectionObserver){
  if(!header) return;
  if(!heroTitle || typeof Observer !== 'function'){ header.classList.toggle('is-revealed', true); return; }
  new Observer(entries => {
    const entry = entries[entries.length - 1];
    header.classList.toggle('is-revealed', !entry.isIntersecting);
  }).observe(heroTitle);
}

// The narrow-screen menu is a popover (Escape and outside taps close it natively). Also close it once a
// destination is chosen, when keyboard focus leaves it, and when the screen widens past the inline nav.
export function closeMenuOnLeave(menu, wideQuery){
  if(!menu) return;
  const close = () => { if(menu.matches(':popover-open')) menu.hidePopover(); };
  // Let the link's own navigation (an in-page jump) run first: closing in the same task lands it short.
  menu.addEventListener('click', event => { if(event.target.closest('a')) setTimeout(close); });
  menu.addEventListener('focusout', event => { if(event.relatedTarget && !menu.contains(event.relatedTarget)) close(); });
  wideQuery?.addEventListener('change', event => { if(!event.matches) close(); });
}

function initThemeToggle(){
  const btn = document.getElementById('theme-toggle');
  if(!btn) return;
  const root = document.documentElement;
  const paint = () => { btn.setAttribute('aria-pressed', String(root.classList.contains('theme-purple'))); };
  paint();
  btn.addEventListener('click', () => {
    root.classList.toggle('theme-purple');
    try { localStorage.setItem('crc-theme', root.classList.contains('theme-purple') ? 'purple' : 'light'); } catch(e){}
    paint();
  });
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    loadNews();
    initSurveillanceHUD();
    playWhenVisible(document.querySelector('.team__video'), undefined, motionGate(matchMedia('(prefers-reduced-motion: reduce)')));
    initMotionToggle();
    initThemeToggle();
    closeMenuOnLeave(document.getElementById('site-nav'), window.matchMedia('(max-width:900px)'));
    revealHeaderPastHero(document.querySelector('.site-header'), document.querySelector('.hero__title'));
    import('./animations/cyborg-glitch.js').then(({ initCyborgGlitch }) => initCyborgGlitch());
  });
}
