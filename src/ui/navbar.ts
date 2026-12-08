import { UI_STRINGS } from './strings';

export type AppRoute = 'trang-chu' | 'thuc-vat' | 'dong-vat' | 'vi-khuan' | 'so-sanh';

interface NavItem {
  route: AppRoute;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { route: 'trang-chu', label: UI_STRINGS.nav.home },
  { route: 'thuc-vat', label: UI_STRINGS.nav.plant },
  { route: 'dong-vat', label: UI_STRINGS.nav.animal },
  { route: 'vi-khuan', label: UI_STRINGS.nav.bacteria },
  { route: 'so-sanh', label: UI_STRINGS.nav.compare },
];

export interface NavbarController {
  element: HTMLElement;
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

function createMenuIconSvg(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const y of [6, 12, 18]) {
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '4');
    line.setAttribute('y1', String(y));
    line.setAttribute('x2', '20');
    line.setAttribute('y2', String(y));
    svg.append(line);
  }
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
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function createSiteNavbar(initialRoute: AppRoute): NavbarController {
  const header = document.createElement('header');
  header.className = 'site-header';

  const inner = document.createElement('div');
  inner.className = 'header-inner';

  // Logo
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

  // Navigation
  const nav = document.createElement('nav');
  nav.className = 'site-nav';
  nav.setAttribute('aria-label', UI_STRINGS.navAriaLabel);

  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.className = 'menu-button';
  menuBtn.setAttribute('popovertarget', 'site-menu');
  menuBtn.setAttribute('popovertargetaction', 'toggle');
  menuBtn.setAttribute('aria-controls', 'site-menu');
  const menuText = document.createElement('span');
  menuText.textContent = UI_STRINGS.menuLabel;
  menuBtn.append(createMenuIconSvg(), menuText);

  const menuList = document.createElement('ul');
  menuList.id = 'site-menu';
  menuList.className = 'site-menu';
  menuList.setAttribute('popover', 'auto');

  const links = new Map<AppRoute, HTMLAnchorElement>();
  for (const item of NAV_ITEMS) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${item.route}`;
    a.textContent = item.label;
    a.addEventListener('click', () => {
      if (menuList.hasAttribute('popover') && typeof menuList.hidePopover === 'function') {
        try {
          menuList.hidePopover();
        } catch {
          // Popover may already be closed
        }
      }
    });
    li.append(a);
    menuList.append(li);
    links.set(item.route, a);
  }

  // Theme toggle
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
    themeBtn.title =
      current === 'dark' ? UI_STRINGS.themeToggle.toLight : UI_STRINGS.themeToggle.toDark;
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

  nav.append(menuBtn, menuList, themeBtn);
  inner.append(logo, nav);
  header.append(inner);

  // Measure inline row vs viewport width to toggle is-wide
  let lastWidth = 0;
  let rafMeasure = 0;

  const updateLayout = (force = false) => {
    const currentWidth = header.clientWidth;
    const isCurrentlyWide = header.classList.contains('is-wide');
    if (!force && !isCurrentlyWide && currentWidth <= lastWidth) {
      return;
    }
    lastWidth = currentWidth;

    const wasOpen =
      menuList.hasAttribute('popover') &&
      typeof menuList.matches === 'function' &&
      menuList.matches(':popover-open');

    header.classList.add('is-measuring', 'is-wide');
    menuList.removeAttribute('popover');

    const fits = inner.scrollWidth <= inner.clientWidth + 1;
    if (!fits) {
      header.classList.remove('is-wide');
      menuList.setAttribute('popover', 'auto');
      if (wasOpen && typeof menuList.showPopover === 'function') {
        try {
          menuList.showPopover();
        } catch {
          // Ignore
        }
      }
    }

    window.cancelAnimationFrame(rafMeasure);
    rafMeasure = window.requestAnimationFrame(() => {
      header.classList.remove('is-measuring');
    });
  };

  const ro = new ResizeObserver(() => updateLayout(false));
  ro.observe(header);
  window.requestAnimationFrame(() => updateLayout(true));

  function setActiveRoute(route: AppRoute): void {
    for (const [key, link] of links) {
      if (key === route) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  setActiveRoute(initialRoute);

  return {
    element: header,
    setActiveRoute,
    dispose() {
      window.cancelAnimationFrame(rafMeasure);
      ro.disconnect();
    },
  };
}
