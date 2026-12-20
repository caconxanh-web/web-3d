import { UI_STRINGS } from './strings';

export type AppRoute =
  | 'trang-chu'
  | 'lab-3d'
  | 'cam-ung-thuc-vat'
  | 'thuc-vat'
  | 'dong-vat'
  | 'vi-khuan'
  | 'nam-dam'
  | 'so-sanh'
  | 'ai-detective'
  | 'tro-choi'
  | 'trien-lam';

interface TabNavItem {
  route: AppRoute;
  label: string;
  shortLabel: string;
  icon: string;
  matches: (r: AppRoute) => boolean;
}

const PRIMARY_TABS: readonly TabNavItem[] = [
  {
    route: 'trang-chu',
    label: UI_STRINGS.portalTabs.knowledge,
    shortLabel: 'Tri Thức',
    icon: '📚',
    matches: (r) => r === 'trang-chu',
  },
  {
    route: 'lab-3d',
    label: UI_STRINGS.portalTabs.lab,
    shortLabel: 'Lab 3D',
    icon: '🧬',
    matches: (r) =>
      r === 'lab-3d' ||
      r === 'cam-ung-thuc-vat' ||
      r === 'thuc-vat' ||
      r === 'dong-vat' ||
      r === 'vi-khuan' ||
      r === 'nam-dam' ||
      r === 'so-sanh',
  },
  {
    route: 'ai-detective',
    label: UI_STRINGS.portalTabs.ai,
    shortLabel: 'Bắt Lỗi AI',
    icon: '🕵️',
    matches: (r) => r === 'ai-detective',
  },
  {
    route: 'tro-choi',
    label: UI_STRINGS.portalTabs.games,
    shortLabel: 'Trò Chơi',
    icon: '🎡',
    matches: (r) => r === 'tro-choi',
  },
  {
    route: 'trien-lam',
    label: UI_STRINGS.portalTabs.stem,
    shortLabel: 'STEM QR',
    icon: '🏷️',
    matches: (r) => r === 'trien-lam',
  },
];

export interface NavbarController {
  headerElement: HTMLElement;
  bottomNavElement: HTMLElement;
  setActiveRoute: (route: AppRoute) => void;
  dispose: () => void;
}

function createLogoSvg(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const outer = document.createElementNS(ns, 'circle');
  outer.setAttribute('cx', '12');
  outer.setAttribute('cy', '12');
  outer.setAttribute('r', '9');
  outer.setAttribute('stroke', 'currentColor');
  outer.setAttribute('stroke-width', '2');

  const inner = document.createElementNS(ns, 'circle');
  inner.setAttribute('cx', '11');
  inner.setAttribute('cy', '11');
  inner.setAttribute('r', '3.5');
  inner.setAttribute('fill', 'currentColor');

  const dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('cx', '16.5');
  dot.setAttribute('cy', '15.5');
  dot.setAttribute('r', '1.5');
  dot.setAttribute('fill', 'currentColor');

  svg.append(outer, inner, dot);
  return svg;
}

function getEffectiveTheme(): 'light' | 'dark' {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  const prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

export function initSavedTheme(): void {
  try {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
    if (window.localStorage.getItem('tvMode') === 'true') {
      document.documentElement.setAttribute('data-tv', 'true');
    }
  } catch {
    // Ignore storage access errors
  }
}

export function createSiteNavbar(initialRoute: AppRoute): NavbarController {
  // ===== Top Header (Desktop + TV Classroom) =====
  const header = document.createElement('header');
  header.className = 'site-header';

  const inner = document.createElement('div');
  inner.className = 'header-inner';

  const logo = document.createElement('a');
  logo.className = 'site-logo';
  logo.href = '#trang-chu';

  const logoMark = document.createElement('span');
  logoMark.className = 'logo-mark';
  logoMark.append(createLogoSvg());

  const brandText = document.createElement('span');
  brandText.textContent = UI_STRINGS.brandName;

  const brandTag = document.createElement('span');
  brandTag.className = 'logo-tag';
  brandTag.textContent = UI_STRINGS.brandTag;

  logo.append(logoMark, brandText, brandTag);

  const nav = document.createElement('nav');
  nav.className = 'site-nav';
  nav.setAttribute('aria-label', UI_STRINGS.navAriaLabel);

  const desktopList = document.createElement('ul');
  desktopList.className = 'site-menu-desktop';

  const topLinks: { item: TabNavItem; el: HTMLAnchorElement }[] = [];
  for (const item of PRIMARY_TABS) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${item.route}`;
    a.textContent = `${item.icon} ${item.label}`;
    li.append(a);
    desktopList.append(li);
    topLinks.push({ item, el: a });
  }

  // TV Presentation Mode Toggle
  const tvBtn = document.createElement('button');
  tvBtn.type = 'button';
  tvBtn.className = 'tv-btn';
  tvBtn.id = 'bTvMode';
  const syncTvBtn = () => {
    const on = document.documentElement.getAttribute('data-tv') === 'true';
    tvBtn.setAttribute('aria-pressed', String(on));
    tvBtn.textContent = on ? '📺 TV: Bật' : '📺 TV';
    tvBtn.title = 'Chế độ trình chiếu TV lớp học (phóng to chữ & nút)';
  };
  tvBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-tv') !== 'true';
    if (next) document.documentElement.setAttribute('data-tv', 'true');
    else document.documentElement.removeAttribute('data-tv');
    try {
      window.localStorage.setItem('tvMode', String(next));
    } catch {
      // Ignore
    }
    syncTvBtn();
  });
  syncTvBtn();

  // Theme Toggle
  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'theme-btn';
  const syncThemeLabel = () => {
    const current = getEffectiveTheme();
    themeBtn.textContent = current === 'dark' ? '☀️' : '🌙';
    themeBtn.setAttribute(
      'aria-label',
      current === 'dark' ? UI_STRINGS.themeToggle.toLight : UI_STRINGS.themeToggle.toDark,
    );
  };
  themeBtn.addEventListener('click', () => {
    const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem('theme', next);
    } catch {
      // Ignore
    }
    syncThemeLabel();
  });
  syncThemeLabel();

  const actionsWrap = document.createElement('div');
  actionsWrap.className = 'header-actions';
  actionsWrap.append(tvBtn, themeBtn);

  nav.append(desktopList, actionsWrap);
  inner.append(logo, nav);
  header.append(inner);

  // ===== Mobile Bottom 5-Tab Bar =====
  const bottomNav = document.createElement('nav');
  bottomNav.className = 'mobile-bottom-nav';
  bottomNav.setAttribute('aria-label', 'Thanh điều hướng 5 phân khu');

  const bottomLinks: { item: TabNavItem; el: HTMLAnchorElement }[] = [];
  for (const item of PRIMARY_TABS) {
    const a = document.createElement('a');
    a.href = `#${item.route}`;
    const ic = document.createElement('span');
    ic.className = 'mb-icon';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = item.icon;
    const tx = document.createElement('span');
    tx.className = 'mb-label';
    tx.textContent = item.shortLabel;
    a.append(ic, tx);
    bottomNav.append(a);
    bottomLinks.push({ item, el: a });
  }

  function setActiveRoute(route: AppRoute): void {
    for (const { item, el } of [...topLinks, ...bottomLinks]) {
      if (item.matches(route)) {
        el.setAttribute('aria-current', 'page');
      } else {
        el.removeAttribute('aria-current');
      }
    }
  }

  setActiveRoute(initialRoute);

  return {
    headerElement: header,
    bottomNavElement: bottomNav,
    setActiveRoute,
    dispose() {
      // No observers to clean up
    },
  };
}
