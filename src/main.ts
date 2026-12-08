import './style.css';
import { getCellContent, type CellId } from './content';
import { createCellViewer, type CellViewer } from './three/viewer';
import { renderPartChips } from './ui/chips';
import { renderComparePage } from './ui/compare';
import { renderHomePage } from './ui/home';
import { renderInfoPanel } from './ui/info-panel';
import { createSiteNavbar, initSavedTheme, type AppRoute } from './ui/navbar';
import { UI_STRINGS } from './ui/strings';

const VALID_ROUTES: readonly AppRoute[] = [
  'trang-chu',
  'thuc-vat',
  'dong-vat',
  'vi-khuan',
  'so-sanh',
];

function isCellRoute(route: AppRoute): route is CellId {
  return route === 'vi-khuan' || route === 'dong-vat' || route === 'thuc-vat';
}

export function getRouteFromHash(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '') as AppRoute;
  return VALID_ROUTES.includes(cleaned) ? cleaned : 'trang-chu';
}

function createToggleButton(
  id: string,
  label: string,
  initialPressed: boolean,
  onToggle: (pressed: boolean) => void,
): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = id;
  btn.textContent = label;
  btn.setAttribute('aria-pressed', String(initialPressed));
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(next));
    onToggle(next);
  });
  return btn;
}

initSavedTheme();

const app = document.querySelector<HTMLDivElement>('#app');
let activeViewer: CellViewer | null = null;

if (app) {
  const navbar = createSiteNavbar(getRouteFromHash(window.location.hash));
  const main = document.createElement('main');
  main.id = 'main-content';

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.textContent = UI_STRINGS.footer;

  app.append(navbar.element, main, footer);

  const renderCellPage = (route: CellId) => {
    const content = getCellContent(route);
    const wrap = document.createElement('div');
    wrap.className = 'page-wrap';

    const header = document.createElement('div');
    header.className = 'viewer-header';

    const titleBox = document.createElement('div');
    const badge = document.createElement('span');
    badge.className = 'cell-card-badge';
    badge.textContent = UI_STRINGS.cellBadges[route];

    const h1 = document.createElement('h1');
    h1.style.marginTop = '8px';
    h1.textContent = UI_STRINGS.cellTypes[route];

    const subtitle = document.createElement('p');
    subtitle.textContent = UI_STRINGS.appSubtitle;
    titleBox.append(badge, h1, subtitle);
    header.append(titleBox);

    const grid = document.createElement('div');
    grid.className = 'viewer-grid';

    // Stage (3D viewer)
    const stage = document.createElement('section');
    stage.className = 'stage';
    stage.id = 'stage';
    stage.setAttribute('aria-label', `${UI_STRINGS.stageAriaPrefix} ${content.ten}`);

    const stageMsg = document.createElement('p');
    stageMsg.className = 'stage-msg';
    stageMsg.id = 'msg';
    stageMsg.textContent = UI_STRINGS.loading3D;

    const labelsLayer = document.createElement('div');
    labelsLayer.className = 'labels-layer';
    labelsLayer.id = 'labels';

    const tools = document.createElement('div');
    tools.className = 'tools';

    // Panel (Info + Chips)
    const panel = document.createElement('aside');
    panel.className = 'panel';

    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.setAttribute('role', 'tablist');

    const infoTab = document.createElement('button');
    infoTab.type = 'button';
    infoTab.setAttribute('role', 'tab');
    infoTab.setAttribute('aria-selected', 'true');
    infoTab.textContent = UI_STRINGS.tabs.info;
    tabs.append(infoTab);

    const infoBox = document.createElement('div');
    infoBox.id = 'info';

    const chipsBox = document.createElement('div');
    chipsBox.className = 'chips';
    chipsBox.id = 'chips';

    panel.append(tabs, infoBox, chipsBox);

    const presentKeys = new Set(content.bo_phan.map((p) => p.key));
    const studentNotes = new Map<string, string>();
    for (const part of content.bo_phan) {
      if (part.hs_mau) {
        studentNotes.set(part.key, part.hs_mau);
      }
    }

    let selectedKey: string | null = null;

    const selectPart = (key: string) => {
      selectedKey = key;
      activeViewer?.setSelection(key);
      renderInfoPanel({
        container: infoBox,
        content,
        selectedKey,
        presentKeys,
        studentNotes,
      });
      renderPartChips({
        container: chipsBox,
        parts: content.bo_phan,
        presentKeys,
        selectedKey,
        onSelect: selectPart,
      });
    };

    const btnCut = createToggleButton('bCut', UI_STRINGS.tools.cutaway, true, (on) => {
      activeViewer?.setCutaway(on);
    });
    const btnLab = createToggleButton('bLab', UI_STRINGS.tools.labels, true, (on) => {
      activeViewer?.setShowLabels(on);
    });
    const btnRot = createToggleButton('bRot', UI_STRINGS.tools.autoRotate, false, (on) => {
      activeViewer?.setAutoRotate(on);
    });
    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.id = 'bReset';
    btnReset.textContent = UI_STRINGS.tools.reset;
    btnReset.addEventListener('click', () => activeViewer?.resetView());

    tools.append(btnCut, btnLab, btnRot, btnReset);
    stage.append(stageMsg, labelsLayer, tools);
    grid.append(stage, panel);
    wrap.append(header, grid);
    main.append(wrap);

    renderInfoPanel({
      container: infoBox,
      content,
      selectedKey,
      presentKeys,
      studentNotes,
    });
    renderPartChips({
      container: chipsBox,
      parts: content.bo_phan,
      presentKeys,
      selectedKey,
      onSelect: selectPart,
    });

    try {
      activeViewer = createCellViewer({
        stageElement: stage,
        labelsElement: labelsLayer,
        content,
        onPick: selectPart,
      });
      stageMsg.textContent = '';
    } catch {
      stageMsg.textContent = UI_STRINGS.webglError;
    }
  };

  const renderRoute = () => {
    if (activeViewer) {
      activeViewer.dispose();
      activeViewer = null;
    }

    const route = getRouteFromHash(window.location.hash);
    navbar.setActiveRoute(route);
    main.textContent = '';

    if (route === 'trang-chu') {
      renderHomePage(main);
    } else if (route === 'so-sanh') {
      renderComparePage(main);
    } else if (isCellRoute(route)) {
      renderCellPage(route);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
