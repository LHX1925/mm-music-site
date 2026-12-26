/**
 * 青音液态玻璃 2.0 手感接入（运行库 3.0.1 / MIT）
 *
 * 范围：只改造「主要操作和切换控件」，保留原布局、配色、图标与业务事件。
 * 外观：crystal 晶莹反光 + appearance:'interaction'（只在按压/拖动时显现玻璃，
 *       松手后玻璃收回，原有选中/禁用/焦点状态仍由宿主清晰表达）。
 * 手感：沿用青音标准弹簧参数；键盘激活与 prefers-reduced-motion 由运行库原生支持。
 */

const GLASS_CONFIG = {
  reflection: 'crystal',
  appearance: 'interaction',
  quality: 'auto',
  theme: 'auto',
};

/**
 * 主要操作按钮（只挑稳定控件）
 * 注意：nav-item / pl-item 带 Vue 动态 v-if 子节点，玻璃运行库往根节点追加
 * 装饰层会打乱 Vue 的 patch 锚点（曾导致「个人中心」文字竖排），因此这里排除，
 * 改由全局 CSS 玻璃层统一提供晶莹质感。
 */
const BUTTON_SELECTORS = [
  '.titlebar .icon-btn',
  '.playerbar .ctl',
  '.sidebar .round-btn',
  '.home .quick-card',
  '.home .hero-card',
  '.home .daily-card',
  '.home .continue-btn',
  '.home .refresh-chip',
  '.profile-page .hero-actions .btn',
  '.profile-page .btn',
  '.rank-page .groups .group',
  '.search-page .chips .chip',
  '.suggest-panel .quick',
  '.suggest-panel .hot-tab',
];

/** 连续切换栏：保留真实按钮与宿主点击逻辑，只在交互时叠加移动镜片 */
const TABS_SELECTORS = ['.discover .tabs', '.search-page .tabs'];

let enabled = false;
let observer = null;
let scheduled = false;
let started = false;

/**
 * 记录每个已挂载玻璃宿主按钮上，运行库依赖的 class。
 * Vue 在动态 :class 变化时会整体重写 el.className（例如每日推荐卡片播放态加 on），
 * 会把 qg-host / qg-button / qg-relative 冲掉，导致装饰层 .qg-lens 退化成普通文档流元素，
 * 把卡片里的歌名歌手区域挤成 0 宽（看起来就是空白卡片）。
 * 这里监听 class 变化并立即补回，运行库内部状态无需重建。
 */
const hostClasses = new WeakMap();

function rememberHostClasses(el) {
  const need = ['qg-host', 'qg-button', 'qg-tabs', 'qg-relative'].filter((c) => el.classList.contains(c));
  if (need.length) hostClasses.set(el, need);
}

function restoreHostClasses(el) {
  const need = hostClasses.get(el);
  if (!need) return;
  for (const c of need) {
    if (!el.classList.contains(c)) el.classList.add(c);
  }
}


function glass() {
  return typeof window !== 'undefined' ? window.QyinGlass : null;
}

function root() {
  return typeof document !== 'undefined' ? document.getElementById('app') : null;
}

function mountButton(q, el) {
  const existing = q.get(el);
  if (existing && existing.type !== 'button') return;
  // 主播放键与上下切歌键同款：不额外强调、不改变原有色彩
  const play = el.classList.contains('play-btn');
  // 导航/歌单等用底色表达选中态的控件，按压时保留宿主绘制规则
  const keepHostPaint = Boolean(
    el.closest('.sidebar') || el.classList.contains('active') || el.classList.contains('group')
  );
  q.button(el, {
    ...GLASS_CONFIG,
    play,
    keepHostPaint,
    contentMotion: 'subtle',
    wrapText: false,
  });
  rememberHostClasses(el);
}

function mountTabs(q, el) {
  const existing = q.get(el);
  if (existing && existing.type !== 'tabs') return;
  const items = Array.from(el.querySelectorAll('button'));
  if (items.length < 2 || items.length > 8) return;
  for (const item of items) {
    if (!item.hasAttribute('data-qg-tab')) item.setAttribute('data-qg-tab', '');
    if (!item.hasAttribute('aria-current')) {
      item.setAttribute('aria-current', item.classList.contains('active') ? 'true' : 'false');
    }
  }
  q.tabs(el, {
    ...GLASS_CONFIG,
    // 保留宿主已有的键盘与点击逻辑，不重复绑定方向键
    keyboard: false,
    getSelected: () => items.findIndex((n) => n.classList.contains('active') || n.getAttribute('aria-current') === 'true'),
    onSelect: (_i, node) => {
      for (const item of items) item.setAttribute('aria-current', item === node ? 'true' : 'false');
      node.click();
    },
  });
  rememberHostClasses(el);
}

/** 同步 aria-current，避免镜片停在上一个选项 */
function syncAria(el) {
  for (const item of el.querySelectorAll('[data-qg-tab]')) {
    const active = item.classList.contains('active');
    if ((item.getAttribute('aria-current') === 'true') !== active) {
      item.setAttribute('aria-current', active ? 'true' : 'false');
    }
  }
}

export function syncQyinGlass() {
  const q = glass();
  const host = root();
  if (!q || !host || !enabled) return;

  for (const sel of BUTTON_SELECTORS) {
    for (const el of host.querySelectorAll(sel)) {
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
      if (!el.clientWidth || !el.clientHeight) continue;
      mountButton(q, el);
    }
  }
  for (const sel of TABS_SELECTORS) {
    for (const el of host.querySelectorAll(sel)) {
      if (!el.clientWidth || !el.clientHeight) continue;
      syncAria(el);
      mountTabs(q, el);
      const handle = q.get(el);
      handle?.sync?.();
    }
  }
  q.refresh();
}

function scheduleSync() {
  if (scheduled || !enabled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    syncQyinGlass();
  });
}

export function setQyinGlassEnabled(next) {
  const want = Boolean(next && glass());
  if (want === enabled && started) return;
  enabled = want;
  if (!enabled) {
    glass()?.destroy();
    observer?.disconnect();
    observer = null;
    return;
  }
  const q = glass();
  q.configure(GLASS_CONFIG);
  // 让焦点轮廓跟随项目主题色
  document.documentElement.style.setProperty('--qg-accent', 'var(--kg-accent, currentColor)');
  if (!observer && typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver((records) => {
      let needSync = false;
      for (const r of records) {
        if (r.type === 'attributes' && r.attributeName === 'class' && hostClasses.has(r.target)) {
          // 框架重写 class 后立即把玻璃所需类补回，避免装饰层把内容挤没
          restoreHostClasses(r.target);
        } else if (r.type === 'childList' && (r.addedNodes.length || r.removedNodes.length)) {
          needSync = true;
        }
      }
      if (needSync) scheduleSync();
    });
    observer.observe(root() || document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
  }
  scheduleSync();
}

export function initQyinGlass(appStore) {
  if (started) return;
  started = true;
  const q = glass();
  if (!q) return;
  setQyinGlassEnabled(appStore?.settings?.glass !== false);
  window.addEventListener('resize', scheduleSync, { passive: true });
  // 切换页签后同步镜片选中项（不改业务点击逻辑）
  document.addEventListener('click', (e) => {
    if (e.target?.closest?.('.tabs .tab, .groups .group, .chips .chip')) scheduleSync();
  }, true);
  // 主题切换、液态玻璃开关变化时重新同步
  const watch = () => setQyinGlassEnabled(appStore?.settings?.glass !== false);
  if (appStore?.$subscribe) appStore.$subscribe(watch);
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener?.('change', () => q.refresh());
}

export function destroyQyinGlass() {
  glass()?.destroy();
  observer?.disconnect();
  observer = null;
  started = false;
}
